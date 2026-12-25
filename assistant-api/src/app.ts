import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import {
  API_PREFIX,
  AUDIO_TYPES,
  MAX_AUDIO_BYTES,
  CLIENT_HEADER,
  CONFIG_VERSION,
  type ConfigResponse,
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
import {
  IMPACTS,
  MAX_SUMMARY,
  SUPPORT_NOTICE_VERSION,
  SUPPORT_SERVICES,
  SYMPTOMS,
  type HandoffRequest,
  type HandoffResponse,
  type ServiceId,
  type Symptom,
} from "../../shared/assistant/support.ts";
import { redact } from "../../shared/assistant/redact.ts";
import { generateAnswer, type Answer, type Answerer } from "./answer.ts";
import { createDailyBudget } from "./budget.ts";
import type { Transcriber } from "./groq.ts";
import { assertTrustedRead, assertTrustedWrite, clientIp, HttpError, readBytes, readCookie, readJson, send } from "./http.ts";
import type { ServerConfig } from "./config.ts";
import type { Controls } from "./controls.ts";
import { createMetrics } from "./metrics.ts";
import { RateLimiter } from "./rateLimit.ts";
import type { Intake } from "./intake.ts";
import { BUDGET_REPLY, intentReply, NO_MODEL_REPLY, routedReply } from "./replies.ts";
import { SessionStore, type Session } from "./sessions.ts";
import type { Store } from "./store.ts";
import { findGuides, type GuideRecord } from "./support/guides.ts";
import { createPortal, cookie, HANDOFF_COOKIE, SUPPORT_PREFIX, type PortalOptions } from "./support/portal.ts";
import type { createStatusSource } from "./support/status.ts";
import { parseFeedback, parseMessageRequest } from "./validate.ts";

const MESSAGES_PATH = new RegExp(`^${API_PREFIX}/sessions/([0-9a-f-]{36})/messages$`);
const CONSULTATIONS_PATH = new RegExp(`^${API_PREFIX}/sessions/([0-9a-f-]{36})/consultations$`);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SESSION_PATH = new RegExp(`^${API_PREFIX}/sessions/([0-9a-f-]{36})$`);
const END_PATH = new RegExp(`^${API_PREFIX}/sessions/([0-9a-f-]{36})/end$`);
const STOP_PATH = new RegExp(`^${API_PREFIX}/sessions/([0-9a-f-]{36})/messages/([0-9a-f-]{36})/stop$`);
const FEEDBACK_PATH = new RegExp(`^${API_PREFIX}/sessions/([0-9a-f-]{36})/messages/([0-9a-f-]{36})/feedback$`);
const TRANSCRIPTION_PATH = new RegExp(`^${API_PREFIX}/sessions/([0-9a-f-]{36})/transcriptions$`);
const HANDOFF_PATH = new RegExp(`^${API_PREFIX}/sessions/([0-9a-f-]{36})/support-handoffs$`);
const SUPPORT_EVENT_PATH = new RegExp(`^${API_PREFIX}/sessions/([0-9a-f-]{36})/support-events$`);
const RECEIPT_PATH = new RegExp(`^${API_PREFIX}/privacy-requests/([A-Za-z0-9_-]{24})$`);

export interface AppOptions {
  now?: () => number;
  /** Omit to run without a model. */
  answerer?: Answerer;
  /** Omit to switch voice input off. */
  transcribe?: Transcriber;
  /** Omit to switch the consultation form off. */
  intake?: Intake;
  /** Where comments and reported answers go. Omit to collect ratings only. */
  reviews?: Pick<Store, "saveFeedback" | "deleteFeedback">;
  /** Called after a request is stored, to start delivery. */
  onReceived?: () => void;
  /** Receives operational events. They never contain message text. */
  log?: (event: Record<string, unknown>) => void;
  /** Public support triage. Omit to leave it out. */
  support?: { status: ReturnType<typeof createStatusSource>; guides: GuideRecord[] };
  /** Signed-in support. Omit unless the identity provider and ticketing are configured. */
  portal?: PortalOptions;
  /** Switches that can change while running. Omit to use the configuration as it is. */
  controls?: () => Controls;
  /** Current delivery backlog, reported as metrics. */
  backlog?: () => { pending: number; failed: number };
}

export function createApp(config: ServerConfig, options: AppOptions = {}) {
  const { now = Date.now, answerer, intake, reviews, onReceived, backlog } = options;
  const metrics = createMetrics();
  const log = (event: Record<string, unknown>) => {
    metrics.event(String(event.event));
    options.log?.(event);
  };
  const defaults: Controls = {
    enabled: config.enabled,
    answers: true,
    consultations: true,
    support: true,
    portal: true,
    rolloutPercent: config.rolloutPercent,
  };
  const controls = options.controls ?? (() => defaults);
  const activeAnswerer = () => (controls().answers ? answerer : undefined);
  const activeIntake = () => (controls().consultations ? intake : undefined);
  const budget = createDailyBudget(config.dailyAnswerLimit, now);
  const activeSupport = () => (controls().support ? options.support : undefined);
  const portalOn = () => controls().enabled && controls().portal;
  const portal =
    options.portal &&
    createPortal(options.portal, {
      allowedOrigins: config.allowedOrigins,
      secureCookies: config.secureCookies,
      trustProxy: config.trustProxy,
      now,
      log,
      enabled: portalOn,
    });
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
  const requestLimiter = new RateLimiter(config.requestsPerMinutePerIp, 60_000, now);
  const transcriptionLimiter = new RateLimiter(6, 60_000, now);
  const transcriptionBudget = createDailyBudget(config.dailyAnswerLimit, now);
  /** Voice follows the AI switch: turning answers off also stops audio going to the provider. */
  const activeTranscriber = () => (controls().answers ? options.transcribe : undefined);
  let generating = 0;

  const trustedWrite = (req: IncomingMessage) => assertTrustedWrite(req, config.allowedOrigins);
  const ipOf = (req: IncomingMessage) => clientIp(req, config.trustProxy);

  function assertWithinLimit(limiter: RateLimiter, key: string) {
    const retryAfter = limiter.hit(key);
    if (retryAfter) throw new HttpError(429, "rate_limited", "Too many requests. Please wait.", retryAfter);
  }

  const cookieName = (sessionId: string) => `zda_${sessionId}`;

  function createSession(req: IncomingMessage, res: ServerResponse) {
    trustedWrite(req);
    assertWithinLimit(sessionLimiter, ipOf(req));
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
    trustedWrite(req);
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
    const model = activeAnswerer();
    if (!model) return { reply: NO_MODEL_REPLY, outcome: "fixed" };
    if (!budget.take()) {
      log({ event: "ALERT_answer_budget_spent", limit: budget.limit });
      return { reply: BUDGET_REPLY, outcome: "fixed" };
    }

    const question = redact(message.text);
    const answer = await generateAnswer(model, question, [...session.history], onDelta, signal);
    if (answer.outcome === "answered" && !signal.aborted) sessions.addToHistory(session, question, answer.reply.paragraphs.join("\n"));
    return answer;
  }

  /** A recording comes in and its text goes back. Neither is stored or logged. */
  async function postTranscription(req: IncomingMessage, res: ServerResponse, sessionId: string) {
    assertTrustedWrite(req, config.allowedOrigins, AUDIO_TYPES);
    assertLive(sessions.resume(sessionId, token(req, sessionId)));
    const transcribe = activeTranscriber();
    if (!transcribe) throw new HttpError(503, "unavailable", "Voice input is unavailable.");
    assertWithinLimit(transcriptionLimiter, ipOf(req));
    const audio = await readBytes(req, MAX_AUDIO_BYTES);
    if (audio.length === 0) throw new HttpError(400, "invalid_request", "The recording is empty.");
    if (!transcriptionBudget.take()) throw new HttpError(503, "unavailable", "Voice input is unavailable today.");

    const startedAt = now();
    try {
      const type = req.headers["content-type"]!.split(";")[0].trim();
      const text = await transcribe(audio, type, AbortSignal.timeout(20_000));
      log({ event: "transcription", ms: now() - startedAt, bytes: audio.length });
      send(res, 200, { text });
    } catch (error) {
      const { name, status } = error as { name?: string; status?: number };
      log({ event: "error", error: `${name} ${status ?? ""}`.trim() });
      throw new HttpError(503, "unavailable", "Voice input is unavailable.");
    }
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
    const usesModel = "text" in message && activeAnswerer() !== undefined && !routedReply(message.text);
    if (usesModel) assertWithinLimit(questionLimiter, ipOf(req));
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
    if (usesModel) metrics.time("ack", now() - startedAt);

    try {
      const signal = AbortSignal.any([stopped.signal, AbortSignal.timeout(config.answerTimeoutMs)]);
      let spoke = false;
      const onDelta = (text: string) => {
        if (!spoke && usesModel) metrics.time("first_text", now() - startedAt);
        spoke = true;
        send({ type: "delta", text });
      };
      const answer = await answerFor(message, session, onDelta, signal);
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
      if (usesModel) metrics.time("final", now() - startedAt);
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
    assertTrustedRead(req, config.allowedOrigins);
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
    trustedWrite(req);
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
    trustedWrite(req);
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
    assertWithinLimit(receiptLimiter, ipOf(req));
    const deletion = sessions.deletionByReceipt(receipt);
    if (!deletion) throw new HttpError(404, "not_found", "Not found.");
    send(res, 200, { status: "completed", ...deletion } satisfies DeletionStatus);
  }

  async function postConsultation(req: IncomingMessage, res: ServerResponse, sessionId: string) {
    const session = resumeSession(req, sessionId);
    const accept = activeIntake();
    if (!accept) throw new HttpError(503, "unavailable", "Requests can't be accepted right now.");
    const key = String(req.headers["idempotency-key"] ?? "");
    if (!UUID.test(key)) throw new HttpError(400, "invalid_request", "A valid Idempotency-Key is required.");
    const body = await readJson(req);
    assertWithinLimit(submissionLimiter, ipOf(req));

    const startedAt = now();
    const result = accept(key, body, session.excerpts);
    metrics.time("intake", now() - startedAt);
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

  /** For monitoring only. Looks like any unknown path without the token. */
  function getMetrics(req: IncomingMessage, res: ServerResponse) {
    const given = Buffer.from(req.headers.authorization ?? "");
    const expected = Buffer.from(`Bearer ${config.metricsToken}`);
    if (!config.metricsToken || given.length !== expected.length || !timingSafeEqual(given, expected)) {
      throw new HttpError(404, "not_found", "Not found.");
    }
    const queue = backlog?.() ?? { pending: 0, failed: 0 };
    res.setHeader("Content-Type", "text/plain; version=0.0.4; charset=utf-8");
    res.end(
      metrics.render({
        assistant_enabled: Number(controls().enabled),
        assistant_answers_used_today: budget.used(),
        assistant_answers_daily_limit: budget.limit,
        assistant_answers_in_progress: generating,
        assistant_deliveries_pending: queue.pending,
        assistant_deliveries_failed: queue.failed,
      }),
    );
  }

  const has = <T extends object>(options: T, key: unknown): key is keyof T & string =>
    typeof key === "string" && Object.hasOwn(options, key);

  /** Status and guides are public information: no session, nothing about the visitor. */
  async function getSupport(req: IncomingMessage, res: ServerResponse, path: string) {
    const support = activeSupport();
    if (!support) throw new HttpError(503, "unavailable", "Support information is unavailable.");
    const query = new URL(req.url!, "http://internal").searchParams;
    const serviceId = query.get("serviceId");
    if (!has(SUPPORT_SERVICES, serviceId)) throw new HttpError(400, "invalid_request", "Unknown service.");
    if (path === `${API_PREFIX}/public-status`) return send(res, 200, await support.status(serviceId as ServiceId));
    const symptom = query.get("symptom");
    if (!has(SYMPTOMS, symptom)) throw new HttpError(400, "invalid_request", "Unknown symptom.");
    log({ event: "support_triage" });
    send(res, 200, { guides: findGuides(support.guides, serviceId as ServiceId, symptom as Symptom, now()) });
  }

  /** What visitors did with a guide. Counted only: nothing else is accepted. */
  async function postSupportEvent(req: IncomingMessage, res: ServerResponse, sessionId: string) {
    resumeSession(req, sessionId);
    const body = (await readJson(req)) as { event?: unknown } | null;
    const event = body?.event;
    if (event !== "resolved" && event !== "escalated" && event !== "source_opened") {
      throw new HttpError(400, "invalid_request", "Unknown event.");
    }
    log({ event: `support_${event}` });
    send(res, 204);
  }

  /** Holds the approved summary for ten minutes, bound to this browser, until sign-in. */
  async function postHandoff(req: IncomingMessage, res: ServerResponse, sessionId: string) {
    const session = resumeSession(req, sessionId);
    if (!options.portal || !portalOn()) throw new HttpError(503, "unavailable", "Secure sign-in is unavailable.");
    const body = ((await readJson(req)) ?? {}) as Partial<HandoffRequest>;
    assertWithinLimit(submissionLimiter, ipOf(req));
    const { serviceId, symptom, impactHint, symptomSummary, selectedExcerptIds, noticeVersion, ...rest } = body;
    if (
      Object.keys(rest).length > 0 ||
      !has(SUPPORT_SERVICES, serviceId) ||
      !has(SYMPTOMS, symptom) ||
      !has(IMPACTS, impactHint) ||
      typeof symptomSummary !== "string" ||
      symptomSummary.length > MAX_SUMMARY ||
      !Array.isArray(selectedExcerptIds) ||
      selectedExcerptIds.length > 6
    ) {
      throw new HttpError(400, "invalid_request", "The request is not valid.");
    }
    // Security concerns and account problems never go through the chat.
    if (symptom === "security") throw new HttpError(400, "invalid_request", "Report security concerns directly.");
    if (noticeVersion !== SUPPORT_NOTICE_VERSION) throw new HttpError(409, "conflict", "The privacy notice was updated.");
    const excerpts = selectedExcerptIds.map((id) => session.excerpts.get(id));
    if (excerpts.some((text) => text === undefined)) {
      throw new HttpError(422, "invalid_request", "Some selected messages are no longer available.");
    }
    const handoff = options.portal.handoffs.create({
      serviceId: serviceId as ServiceId,
      symptom: symptom as Symptom,
      impactHint: impactHint as HandoffRequest["impactHint"],
      summary: redact(symptomSummary.trim()),
      excerpts: excerpts as string[],
      draftVersion: 1,
    });
    if (!handoff) throw new HttpError(503, "unavailable", "Please try again shortly.");
    log({ event: "support_handoff" });
    // Lax, so it is still there when the identity provider sends the visitor back.
    res.setHeader("Set-Cookie", cookie(HANDOFF_COOKIE, handoff.cookie, 600, config.secureCookies, "Lax"));
    send(res, 201, { expiresAt: new Date(handoff.expiresAt).toISOString() } satisfies HandoffResponse);
  }

  async function route(req: IncomingMessage, res: ServerResponse) {
    const path = (req.url ?? "/").split("?")[0];

    if (req.method === "GET" && path === "/healthz") return send(res, 200, { status: "ok" });
    if (req.method === "GET" && path === "/metrics") return getMetrics(req, res);
    assertWithinLimit(requestLimiter, ipOf(req));

    if (req.method === "OPTIONS") {
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
      res.setHeader("Access-Control-Allow-Headers", `content-type, idempotency-key, x-csrf-token, ${CLIENT_HEADER}`);
      res.setHeader("Access-Control-Max-Age", "600");
      return send(res, 204);
    }
    if (req.method === "GET" && path === `${API_PREFIX}/config`) {
      const body: ConfigResponse = {
        enabled: controls().enabled,
        rolloutPercent: controls().rolloutPercent,
        configVersion: CONFIG_VERSION,
        locale: "en-US",
        supportedLocales: ["en-US"],
        answersEnabled: activeAnswerer() !== undefined,
        voiceEnabled: activeTranscriber() !== undefined,
        consultationsEnabled: activeIntake() !== undefined,
        feedbackDetailsEnabled: reviews !== undefined,
        supportEnabled: activeSupport() !== undefined,
        portalEnabled: options.portal !== undefined && portalOn(),
      };
      return send(res, 200, body);
    }

    if (req.method === "GET" && (path === `${API_PREFIX}/public-status` || path === `${API_PREFIX}/support-guidance`)) {
      return getSupport(req, res, path);
    }
    if (path.startsWith(`${SUPPORT_PREFIX}/`)) {
      // Without a configured portal these paths simply don't exist.
      if (!portal || !(await portal.handle(req, res, path))) throw new HttpError(404, "not_found", "Not found.");
      return;
    }

    const handoff = HANDOFF_PATH.exec(path);
    const supportEvent = SUPPORT_EVENT_PATH.exec(path);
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
    const transcription = TRANSCRIPTION_PATH.exec(path);
    const isSessions = path === `${API_PREFIX}/sessions`;
    const isWrite =
      (req.method === "POST" && (isSessions || messages || stop || consultations || transcription || handoff || supportEvent)) ||
      (req.method === "PUT" && feedback);
    if (isWrite) {
      if (stop) return postStop(req, res, stop[1], stop[2]);
      if (!controls().enabled) throw new HttpError(503, "unavailable", "The assistant is unavailable.");
      if (handoff) return postHandoff(req, res, handoff[1]);
      if (supportEvent) return postSupportEvent(req, res, supportEvent[1]);
      if (transcription) return postTranscription(req, res, transcription[1]);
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
      res.once("finish", () => metrics.response(res.statusCode));
      await route(req, res);
    } catch (error) {
      req.resume();
      const known = error instanceof HttpError;
      if (known && error.status === 429) metrics.event("rate_limited");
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
    requestLimiter.sweep();
    transcriptionLimiter.sweep();
    portal?.sweep();
    receiptLimiter.sweep();
  }

  return { handle, sweep };
}
