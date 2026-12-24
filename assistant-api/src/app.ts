import { createHash, randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import {
  API_PREFIX,
  CLIENT_HEADER,
  CONFIG_VERSION,
  type ConfigResponse,
  type ErrorCode,
  type ErrorResponse,
  type MessageRequest,
  type SessionResponse,
  type StreamEvent,
} from "../../shared/assistant/catalog.ts";
import {
  type DeletionResponse,
  type DeletionStatus,
  type EndResponse,
  type SnapshotResponse,
  type StopResponse,
} from "../../shared/assistant/lifecycle.ts";
import { redact } from "../../shared/assistant/redact.ts";
import { generateAnswer, type Answer, type Answerer } from "./answer.ts";
import type { ServerConfig } from "./config.ts";
import { RateLimiter } from "./rateLimit.ts";
import type { Intake } from "./intake.ts";
import { intentReply, NO_MODEL_REPLY, routedReply } from "./replies.ts";
import { SessionStore, type Session } from "./sessions.ts";
import type { Store } from "./store.ts";
import { parseFeedback, parseMessageRequest } from "./validate.ts";

const MAX_BODY_BYTES = 16 * 1024;
const MESSAGES_PATH = new RegExp(`^${API_PREFIX}/sessions/([0-9a-f-]{36})/messages$`);
const CONSULTATIONS_PATH = new RegExp(`^${API_PREFIX}/sessions/([0-9a-f-]{36})/consultations$`);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SESSION_PATH = new RegExp(`^${API_PREFIX}/sessions/([0-9a-f-]{36})$`);
const END_PATH = new RegExp(`^${API_PREFIX}/sessions/([0-9a-f-]{36})/end$`);
const STOP_PATH = new RegExp(`^${API_PREFIX}/sessions/([0-9a-f-]{36})/messages/([0-9a-f-]{36})/stop$`);
const FEEDBACK_PATH = new RegExp(`^${API_PREFIX}/sessions/([0-9a-f-]{36})/messages/([0-9a-f-]{36})/feedback$`);
const RECEIPT_PATH = new RegExp(`^${API_PREFIX}/privacy-requests/([A-Za-z0-9_-]{24})$`);

class HttpError extends Error {
  status: number;
  code: ErrorCode;
  retryAfter?: number;

  constructor(status: number, code: ErrorCode, message: string, retryAfter?: number) {
    super(message);
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

export interface AppOptions {
  now?: () => number;
  /** Omit to run without a model. */
  answerer?: Answerer;
  /** Omit to switch the consultation form off. */
  intake?: Intake;
  /** Where comments and reported answers go. Omit to collect ratings only. */
  reviews?: Pick<Store, "saveFeedback" | "deleteFeedback">;
  /** Called after a request is stored, to start delivery. */
  onReceived?: () => void;
  /** Receives operational events. They never contain message text. */
  log?: (event: Record<string, unknown>) => void;
}

export function createApp(config: ServerConfig, options: AppOptions = {}) {
  const { now = Date.now, answerer, intake, reviews, onReceived, log = () => {} } = options;
  const sessions = new SessionStore({
    idleMs: config.sessionIdleMs,
    absoluteMs: config.sessionAbsoluteMs,
    maxSessions: config.maxSessions,
    now,
  });
  const sessionLimiter = new RateLimiter(config.sessionsPerMinutePerIp, 60_000, now);
  const messageLimiter = new RateLimiter(config.messagesPerMinutePerSession, 60_000, now);
  const questionLimiter = new RateLimiter(config.questionsPerMinutePerIp, 60_000, now);
  const submissionLimiter = new RateLimiter(config.submissionsPerMinutePerIp, 60_000, now);
  const feedbackLimiter = new RateLimiter(config.messagesPerMinutePerSession, 60_000, now);
  const receiptLimiter = new RateLimiter(config.sessionsPerMinutePerIp, 60_000, now);
  let generating = 0;

  function send(res: ServerResponse, status: number, body?: object) {
    res.statusCode = status;
    if (body) res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(body ? JSON.stringify(body) : undefined);
  }

  /** CSRF defence for state-changing requests: known origin, JSON body, custom header. */
  function assertTrustedWrite(req: IncomingMessage) {
    const { origin } = req.headers;
    if (!origin || !config.allowedOrigins.includes(origin)) {
      throw new HttpError(403, "forbidden_origin", "This origin is not allowed.");
    }
    if (req.headers[CLIENT_HEADER] !== "web" || !req.headers["content-type"]?.startsWith("application/json")) {
      throw new HttpError(400, "invalid_request", "Missing required request headers.");
    }
  }

  function clientIp(req: IncomingMessage): string {
    if (config.trustProxy) {
      // The last entry is the one our own proxy appended; earlier ones can be forged.
      const forwarded = String(req.headers["x-forwarded-for"] ?? "").split(",").pop()?.trim();
      if (forwarded) return forwarded;
    }
    return req.socket.remoteAddress ?? "unknown";
  }

  function assertWithinLimit(limiter: RateLimiter, key: string) {
    const retryAfter = limiter.hit(key);
    if (retryAfter) throw new HttpError(429, "rate_limited", "Too many requests. Please wait.", retryAfter);
  }

  async function readJson(req: IncomingMessage): Promise<unknown> {
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      // Keep draining oversized bodies so the client can still read the 413.
      if (size <= MAX_BODY_BYTES) chunks.push(chunk);
    }
    if (size > MAX_BODY_BYTES) throw new HttpError(413, "payload_too_large", "Request body is too large.");
    try {
      return JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
      throw new HttpError(400, "invalid_request", "Request body must be valid JSON.");
    }
  }

  function readCookie(req: IncomingMessage, name: string): string | undefined {
    for (const part of (req.headers.cookie ?? "").split(";")) {
      const [key, ...value] = part.trim().split("=");
      if (key === name) return value.join("=");
    }
  }

  const cookieName = (sessionId: string) => `zda_${sessionId}`;

  function createSession(req: IncomingMessage, res: ServerResponse) {
    assertTrustedWrite(req);
    assertWithinLimit(sessionLimiter, clientIp(req));
    req.resume();

    const created = sessions.create();
    if (!created) throw new HttpError(503, "unavailable", "The assistant is busy. Please try again shortly.");

    const { session, token } = created;
    // One cookie per session, scoped to its path, so several open tabs don't overwrite each other.
    const cookie = [
      `${cookieName(session.id)}=${token}`,
      `Path=${API_PREFIX}/sessions/${session.id}`,
      `Max-Age=${config.sessionAbsoluteMs / 1000}`,
      "HttpOnly",
      "SameSite=Strict",
      ...(config.secureCookies ? ["Secure"] : []),
    ].join("; ");
    res.setHeader("Set-Cookie", cookie);

    const body: SessionResponse = {
      sessionId: session.id,
      expiresAt: new Date(sessions.expiresAt(session)).toISOString(),
    };
    send(res, 201, body);
  }

  const token = (req: IncomingMessage, sessionId: string) => readCookie(req, cookieName(sessionId));

  function assertLive(session: Session | null): asserts session is Session {
    if (!session || session.ended) throw new HttpError(401, "session_invalid", "Your session has expired.");
  }

  /** The caller's own session, including an ended one. */
  function ownSession(req: IncomingMessage, sessionId: string): Session {
    const session = sessions.resume(sessionId, token(req, sessionId));
    if (!session) throw new HttpError(401, "session_invalid", "Your session has expired.");
    return session;
  }

  /** A conversation that can still be written to. */
  function resumeSession(req: IncomingMessage, sessionId: string): Session {
    assertTrustedWrite(req);
    const session = sessions.resume(sessionId, token(req, sessionId));
    assertLive(session);
    return session;
  }

  /** Writes events as a server-sent event stream, numbering them in order. */
  function openStream(res: ServerResponse, requestId: string, session: Session) {
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("X-Accel-Buffering", "no");
    return (event: StreamEvent extends infer E ? (E extends StreamEvent ? Omit<E, "requestId" | "sequence"> : never) : never) => {
      // Numbered across the whole session, so a late event can always be told from a newer one.
      const full = { ...event, requestId, sequence: ++session.lastSeq } as StreamEvent;
      if (!res.writableEnded) res.write(`data: ${JSON.stringify(full)}\n\n`);
      return full;
    };
  }

  /** Decides how a message is answered. Only unrouted typed questions reach the model. */
  async function answerFor(
    message: MessageRequest,
    session: Session,
    onDelta: (text: string) => void,
    signal: AbortSignal,
  ): Promise<Answer> {
    if ("intentId" in message) return { reply: intentReply(message.intentId), outcome: "fixed" };
    const routed = routedReply(message.text);
    if (routed) return { reply: routed, outcome: "fixed" };
    if (!answerer) return { reply: NO_MODEL_REPLY, outcome: "fixed" };

    const question = redact(message.text);
    const answer = await generateAnswer(answerer, question, [...session.history], onDelta, signal);
    if (answer.outcome === "answered" && !signal.aborted) sessions.addToHistory(session, question, answer.reply.paragraphs.join("\n"));
    return answer;
  }

  async function postMessage(req: IncomingMessage, res: ServerResponse, sessionId: string) {
    const session = resumeSession(req, sessionId);
    const message = parseMessageRequest(await readJson(req));
    assertLive(session); // It may have been ended while the body was arriving.
    if (!message) throw new HttpError(400, "invalid_request", "The message is not valid.");

    const fingerprint = createHash("sha256")
      .update(JSON.stringify("intentId" in message ? ["intent", message.intentId] : ["text", message.text]))
      .digest("base64");
    const previous = session.replies.get(message.clientMessageId);
    if (previous) {
      if (previous.fingerprint !== fingerprint) {
        throw new HttpError(409, "conflict", "This message ID was already used for different content.");
      }
      if (!previous.final) throw new HttpError(409, "conflict", "This message is still being answered.");
      // Replay the stored answer: a retry never generates or records a second one.
      openStream(res, previous.final.requestId, session)(previous.final);
      return res.end();
    }

    assertWithinLimit(messageLimiter, session.id);
    const usesModel = "text" in message && answerer !== undefined && !routedReply(message.text);
    if (usesModel) assertWithinLimit(questionLimiter, clientIp(req));
    if (session.active) throw new HttpError(409, "conflict", "Please wait for the current answer to finish.");
    if (usesModel && generating >= config.maxConcurrentAnswers) {
      throw new HttpError(503, "unavailable", "The assistant is busy. Please try again shortly.");
    }
    if (sessions.isFull(session)) {
      throw new HttpError(401, "session_invalid", "This conversation is full. Please start a new one.");
    }

    // Aborted when the visitor stops the answer, closes the connection, or ends or deletes the chat.
    const stopped = new AbortController();
    session.active = { clientMessageId: message.clientMessageId, controller: stopped };
    session.stopped.delete(message.clientMessageId);
    if (usesModel) generating += 1;
    session.replies.set(message.clientMessageId, { fingerprint });

    res.on("close", () => {
      if (!res.writableFinished) stopped.abort();
    });
    const startedAt = now();
    const requestId = randomUUID();
    const send = openStream(res, requestId, session);
    send({ type: "accepted", clientMessageId: message.clientMessageId });

    try {
      const signal = AbortSignal.any([stopped.signal, AbortSignal.timeout(config.answerTimeoutMs)]);
      const answer = await answerFor(message, session, (text) => send({ type: "delta", text }), signal);
      stopped.signal.throwIfAborted();
      const final = send({
        type: "final",
        messageId: randomUUID(),
        reply: answer.reply,
        outcome: answer.outcome,
      }) as Extract<StreamEvent, { type: "final" }>;
      session.replies.set(message.clientMessageId, { fingerprint, final });
      session.version += 1;
      if ("text" in message) session.excerpts.set(message.clientMessageId, redact(message.text));
      log({ event: answer.outcome, requestId, ms: now() - startedAt, ...answer.usage });
    } catch (error) {
      // Forget the attempt so the same message can be retried.
      session.replies.delete(message.clientMessageId);
      if (stopped.signal.aborted) {
        if (!session.ended) session.stopped.add(message.clientMessageId);
        log({ event: "canceled", requestId, ms: now() - startedAt });
      } else {
        // Provider details stay in the server log, never in the response.
        log({ event: "error", requestId, ms: now() - startedAt, error: errorLabel(error) });
        send({ type: "error", code: "unavailable", retryable: true });
      }
    } finally {
      session.active = null;
      if (usesModel) generating -= 1;
      res.end();
    }
  }

  function errorLabel(error: unknown): string {
    if (!(error instanceof Error)) return typeof error;
    const status = (error as { status?: unknown }).status;
    return typeof status === "number" ? `${error.constructor.name} ${status}` : error.constructor.name;
  }

  async function putFeedback(req: IncomingMessage, res: ServerResponse, sessionId: string, messageId: string) {
    const session = resumeSession(req, sessionId);
    const feedback = parseFeedback(await readJson(req));
    const answer = [...session.replies].find(([, entry]) => entry.final?.messageId === messageId);
    if (!feedback || !answer) throw new HttpError(400, "invalid_request", "The feedback is not valid.");
    assertWithinLimit(feedbackLimiter, session.id);

    const { rating, reason, comment, includeExchange } = feedback;
    if (!reviews && (comment || includeExchange)) {
      throw new HttpError(503, "unavailable", "Comments can't be saved right now.");
    }
    const [clientMessageId, { final }] = answer;
    reviews?.saveFeedback(session.id, messageId, {
      rating,
      reason,
      comment: comment && redact(comment),
      ...(includeExchange && {
        question: session.excerpts.get(clientMessageId),
        answer: final!.reply.paragraphs.join("\n"),
      }),
    });
    session.ratings.set(messageId, rating);
    log({ event: "feedback", requestId: final!.requestId, rating, reason });
    send(res, 200, { rating, reason });
  }

  async function postStop(req: IncomingMessage, res: ServerResponse, sessionId: string, clientMessageId: string) {
    const session = resumeSession(req, sessionId);
    await readJson(req);
    let state: StopResponse["state"] = "not_found";
    if (session.active?.clientMessageId === clientMessageId) {
      session.active.controller.abort();
      session.stopped.add(clientMessageId);
      state = "stopped";
    } else if (session.stopped.has(clientMessageId)) state = "stopped";
    else if (session.replies.get(clientMessageId)?.final) state = "complete";
    send(res, 200, { state, lastEventSeq: session.lastSeq } satisfies StopResponse);
  }

  /** What the server holds, so a client that lost its connection can check before sending again. */
  function getSnapshot(req: IncomingMessage, res: ServerResponse, sessionId: string) {
    // The custom header forces a CORS preflight; same-origin GETs carry no Origin header.
    const { origin } = req.headers;
    if ((origin && !config.allowedOrigins.includes(origin)) || req.headers[CLIENT_HEADER] !== "web") {
      throw new HttpError(403, "forbidden_origin", "This request is not allowed.");
    }
    const session = ownSession(req, sessionId);
    const body: SnapshotResponse = {
      state: session.ended ? "ended" : "active",
      version: session.version,
      expiresAt: new Date(sessions.expiresAt(session)).toISOString(),
      lastEventSeq: session.lastSeq,
      messages: [...session.replies].map(([clientMessageId, { final }]) =>
        final
          ? {
              clientMessageId,
              status: "complete",
              final: {
                messageId: final.messageId,
                reply: final.reply,
                outcome: final.outcome,
                rating: session.ratings.get(final.messageId),
              },
            }
          : { clientMessageId, status: "generating" },
      ),
    };
    send(res, 200, body);
  }

  /** Ends the chat. Requests already submitted are separate records and are not touched. */
  async function postEnd(req: IncomingMessage, res: ServerResponse, sessionId: string) {
    assertTrustedWrite(req);
    const session = ownSession(req, sessionId);
    const body = (await readJson(req)) as { expectedVersion?: unknown } | null;
    const expected = body?.expectedVersion;
    if (!session.ended) {
      if (expected !== undefined && expected !== session.version) {
        throw new HttpError(409, "conflict", "The conversation has changed. Refresh and try again.");
      }
      sessions.end(session);
      log({ event: "session_ended" });
    }
    send(res, 200, { state: "ended", version: session.version } satisfies EndResponse);
  }

  async function deleteSession(req: IncomingMessage, res: ServerResponse, sessionId: string) {
    assertTrustedWrite(req);
    await readJson(req);
    const repeat = sessions.deletionOf(sessionId, token(req, sessionId));
    if (repeat) return send(res, 200, { status: "completed", ...repeat } satisfies DeletionResponse);

    const session = ownSession(req, sessionId);
    sessions.end(session); // Access is revoked first, even if the next step fails and must be retried.
    try {
      reviews?.deleteFeedback(session.id);
    } catch (error) {
      log({ event: "ALERT_deletion_failed", error: errorLabel(error) });
      throw new HttpError(503, "unavailable", "The deletion could not be completed. Please try again.");
    }
    const receipt = sessions.delete(session);
    log({ event: "session_deleted" });
    send(res, 200, { status: "completed", ...receipt } satisfies DeletionResponse);
  }

  function getDeletionStatus(req: IncomingMessage, res: ServerResponse, receipt: string) {
    assertWithinLimit(receiptLimiter, clientIp(req));
    const deletion = sessions.deletionByReceipt(receipt);
    if (!deletion) throw new HttpError(404, "not_found", "Not found.");
    send(res, 200, { status: "completed", ...deletion } satisfies DeletionStatus);
  }

  async function postConsultation(req: IncomingMessage, res: ServerResponse, sessionId: string) {
    const session = resumeSession(req, sessionId);
    if (!intake) throw new HttpError(503, "unavailable", "Requests can't be accepted right now.");
    const key = String(req.headers["idempotency-key"] ?? "");
    if (!UUID.test(key)) throw new HttpError(400, "invalid_request", "A valid Idempotency-Key is required.");
    const body = await readJson(req);
    assertWithinLimit(submissionLimiter, clientIp(req));

    const result = intake(key, body, session.excerpts);
    if (result.status === 400) throw new HttpError(400, "invalid_request", "The request is not valid.");
    if (result.status === 409) {
      throw new HttpError(409, "conflict", "This request changed or the privacy notice was updated.");
    }
    if (result.status === 422) {
      const error: ErrorResponse = { error: { code: "invalid_request", message: "Please check the highlighted fields." } };
      return send(res, 422, { ...error, fields: result.fields });
    }
    if (result.status === 201) {
      log({ event: "consultation_received", reference: result.body.reference });
      onReceived?.();
    }
    send(res, result.status, result.body);
  }

  async function route(req: IncomingMessage, res: ServerResponse) {
    const path = (req.url ?? "/").split("?")[0];

    if (req.method === "OPTIONS") {
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
      res.setHeader("Access-Control-Allow-Headers", `content-type, idempotency-key, ${CLIENT_HEADER}`);
      res.setHeader("Access-Control-Max-Age", "600");
      return send(res, 204);
    }
    if (req.method === "GET" && path === "/healthz") return send(res, 200, { status: "ok" });
    if (req.method === "GET" && path === `${API_PREFIX}/config`) {
      const body: ConfigResponse = {
        enabled: config.enabled,
        configVersion: CONFIG_VERSION,
        locale: "en-US",
        supportedLocales: ["en-US"],
        answersEnabled: answerer !== undefined,
        consultationsEnabled: intake !== undefined,
        feedbackDetailsEnabled: reviews !== undefined,
      };
      return send(res, 200, body);
    }

    const session = SESSION_PATH.exec(path);
    const receipt = RECEIPT_PATH.exec(path);
    // Ending, deleting and checking stay available when the assistant is switched off.
    if (req.method === "GET" && session) return getSnapshot(req, res, session[1]);
    if (req.method === "GET" && receipt) return getDeletionStatus(req, res, receipt[1]);
    if (req.method === "DELETE" && session) return deleteSession(req, res, session[1]);
    const end = END_PATH.exec(path);
    if (req.method === "POST" && end) return postEnd(req, res, end[1]);

    const messages = MESSAGES_PATH.exec(path);
    const stop = STOP_PATH.exec(path);
    const feedback = FEEDBACK_PATH.exec(path);
    const consultations = CONSULTATIONS_PATH.exec(path);
    const isSessions = path === `${API_PREFIX}/sessions`;
    const isWrite =
      (req.method === "POST" && (isSessions || messages || stop || consultations)) || (req.method === "PUT" && feedback);
    if (isWrite) {
      if (stop) return postStop(req, res, stop[1], stop[2]);
      if (!config.enabled) throw new HttpError(503, "unavailable", "The assistant is unavailable.");
      if (consultations) return postConsultation(req, res, consultations[1]);
      if (feedback) return putFeedback(req, res, feedback[1], feedback[2]);
      return messages ? postMessage(req, res, messages[1]) : createSession(req, res);
    }
    throw new HttpError(404, "not_found", "Not found.");
  }

  async function handle(req: IncomingMessage, res: ServerResponse) {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Vary", "Origin");

    const { origin } = req.headers;
    if (origin && config.allowedOrigins.includes(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader("Access-Control-Expose-Headers", "Retry-After");
    }

    try {
      await route(req, res);
    } catch (error) {
      req.resume();
      const known = error instanceof HttpError;
      if (!known) console.error("Unhandled error:", error instanceof Error ? error.name : typeof error);
      if (known && error.retryAfter) res.setHeader("Retry-After", String(error.retryAfter));
      const body: ErrorResponse = {
        error: known
          ? { code: error.code, message: error.message }
          : { code: "unavailable", message: "Something went wrong." },
      };
      send(res, known ? error.status : 500, body);
    }
  }

  function sweep() {
    sessions.sweep();
    sessionLimiter.sweep();
    messageLimiter.sweep();
    questionLimiter.sweep();
    submissionLimiter.sweep();
    feedbackLimiter.sweep();
    receiptLimiter.sweep();
  }

  return { handle, sweep };
}
