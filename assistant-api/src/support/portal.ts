/**
 * The signed-in half of support: sign-in, redeeming a handoff, submitting a ticket and reading its
 * receipt. Every operation checks the session, and every record is checked against its owner and
 * organization. Nothing here is reachable through the public assistant's session.
 */
import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { redact } from "../../../shared/assistant/redact.ts";
import {
  IMPACTS,
  MAX_SUMMARY,
  SUPPORT_SERVICES,
  type PortalUser,
  type TicketReceipt,
  type TicketRequest,
} from "../../../shared/assistant/support.ts";
import { assertTrustedRead, assertTrustedWrite, clientIp, HttpError, readCookie, readJson, send } from "../http.ts";
import { RateLimiter } from "../rateLimit.ts";
import type { Store } from "../store.ts";
import type { Handoffs } from "./handoffs.ts";
import type { Flow, Identity, IdentityProvider } from "./identity.ts";

export const SUPPORT_PREFIX = "/api/v1/support";
export const HANDOFF_COOKIE = "zsh";
const FLOW_COOKIE = "zsf";
const SESSION_COOKIE = "zsp";
const FLOW_TTL_MS = 10 * 60_000;
const SESSION_IDLE_MS = 30 * 60_000;
const SESSION_MAX_MS = 8 * 60 * 60_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RECEIPT_PATH = new RegExp(`^${SUPPORT_PREFIX}/requests/(ZS-[0-9A-F]{10})$`);

export interface PortalOptions {
  identity: IdentityProvider;
  handoffs: Handoffs;
  /** Encrypted ticket database with an outbox, separate from consultation requests. */
  tickets: Store;
  /** Where the portal page lives. The only place sign-in ever returns to. */
  portalUrl: string;
  onReceived?: () => void;
}

interface PortalContext {
  allowedOrigins: string[];
  secureCookies: boolean;
  trustProxy: boolean;
  now: () => number;
  log: (event: Record<string, unknown>) => void;
  enabled: () => boolean;
}

interface PortalSession extends Identity {
  csrfToken: string;
  createdAt: number;
  lastSeenAt: number;
}

export function cookie(name: string, value: string, maxAgeSeconds: number, secure: boolean, sameSite: "Lax" | "Strict") {
  return [
    `${name}=${value}`,
    `Path=${SUPPORT_PREFIX}`,
    `Max-Age=${maxAgeSeconds}`,
    "HttpOnly",
    `SameSite=${sameSite}`,
    ...(secure ? ["Secure"] : []),
  ].join("; ");
}

const digest = (value: string) => createHash("sha256").update(value).digest("base64url");

export function createPortal(options: PortalOptions, context: PortalContext) {
  const { identity, handoffs, tickets, portalUrl, onReceived } = options;
  const { allowedOrigins, secureCookies, trustProxy, now, log, enabled } = context;
  const flows = new Map<string, Flow & { expiresAt: number }>();
  const sessions = new Map<string, PortalSession>();
  const signIns = new RateLimiter(10, 60_000, now);
  const submissions = new RateLimiter(10, 60_000, now);

  const redirect = (res: ServerResponse, url: string) => {
    res.statusCode = 303;
    res.setHeader("Location", url);
    res.end();
  };
  /** Adds a fixed word to the portal address so the page can explain what happened. */
  const backToPortal = (res: ServerResponse, problem: "failed" | "unavailable") =>
    redirect(res, `${portalUrl}?signin=${problem}`);

  function currentSession(req: IncomingMessage): [string, PortalSession] {
    const token = readCookie(req, SESSION_COOKIE);
    const id = token ? digest(token) : "";
    const session = sessions.get(id);
    if (!session || now() - session.lastSeenAt > SESSION_IDLE_MS || now() - session.createdAt > SESSION_MAX_MS) {
      sessions.delete(id);
      throw new HttpError(401, "session_invalid", "Please sign in.");
    }
    session.lastSeenAt = now();
    return [id, session];
  }

  /** A signed-in write: trusted origin and headers, and the token only our own page can read. */
  function writingSession(req: IncomingMessage) {
    assertTrustedWrite(req, allowedOrigins);
    const [id, session] = currentSession(req);
    const given = Buffer.from(String(req.headers["x-csrf-token"] ?? ""));
    const expected = Buffer.from(session.csrfToken);
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
      throw new HttpError(403, "forbidden_origin", "This request is not allowed.");
    }
    return [id, session] as const;
  }

  async function login(req: IncomingMessage, res: ServerResponse) {
    const retryAfter = signIns.hit(clientIp(req, trustProxy));
    if (retryAfter) throw new HttpError(429, "rate_limited", "Too many requests. Please wait.", retryAfter);
    if (flows.size >= 5_000) return backToPortal(res, "unavailable");
    try {
      const { url, flow } = await identity.start();
      const id = randomBytes(24).toString("base64url");
      flows.set(id, { ...flow, expiresAt: now() + FLOW_TTL_MS });
      // Lax: the browser must send it when the identity provider redirects back.
      res.setHeader("Set-Cookie", cookie(FLOW_COOKIE, id, FLOW_TTL_MS / 1000, secureCookies, "Lax"));
      redirect(res, url);
    } catch (error) {
      log({ event: "signin_unavailable", error: error instanceof Error ? error.name : typeof error });
      backToPortal(res, "unavailable");
    }
  }

  async function callback(req: IncomingMessage, res: ServerResponse) {
    const id = readCookie(req, FLOW_COOKIE) ?? "";
    const flow = flows.get(id);
    flows.delete(id); // Each sign-in attempt can be completed once.
    const clearFlow = cookie(FLOW_COOKIE, "", 0, secureCookies, "Lax");
    res.setHeader("Set-Cookie", clearFlow);
    if (!flow || now() >= flow.expiresAt) return backToPortal(res, "failed");
    try {
      const person = await identity.finish(new URL(req.url!, "http://internal").search, flow);
      // Always a new session ID after signing in.
      const previous = readCookie(req, SESSION_COOKIE);
      if (previous) sessions.delete(digest(previous));
      const token = randomBytes(32).toString("base64url");
      sessions.set(digest(token), {
        ...person,
        csrfToken: randomBytes(32).toString("base64url"),
        createdAt: now(),
        lastSeenAt: now(),
      });
      res.setHeader("Set-Cookie", [clearFlow, cookie(SESSION_COOKIE, token, SESSION_MAX_MS / 1000, secureCookies, "Strict")]);
      log({ event: "signed_in" });
      redirect(res, portalUrl);
    } catch (error) {
      // The provider's message can contain codes or tokens, so only its type is logged.
      log({ event: "signin_failed", error: error instanceof Error ? error.name : typeof error });
      backToPortal(res, "failed");
    }
  }

  function parseTicket(body: unknown): TicketRequest | null {
    if (typeof body !== "object" || body === null) return null;
    const { organizationId, serviceId, impactHint, summary, includeExcerpts, draftVersion, ...rest } = body as Record<string, unknown>;
    if (Object.keys(rest).length > 0) return null;
    if (typeof organizationId !== "string" || organizationId.length > 200) return null;
    if (typeof serviceId !== "string" || !Object.hasOwn(SUPPORT_SERVICES, serviceId)) return null;
    if (typeof impactHint !== "string" || !Object.hasOwn(IMPACTS, impactHint)) return null;
    if (typeof summary !== "string" || summary.length > MAX_SUMMARY) return null;
    if (typeof includeExcerpts !== "boolean" || !Number.isInteger(draftVersion)) return null;
    return body as TicketRequest;
  }

  async function submit(req: IncomingMessage, res: ServerResponse) {
    const [, session] = writingSession(req);
    const key = String(req.headers["idempotency-key"] ?? "");
    if (!UUID.test(key)) throw new HttpError(400, "invalid_request", "A valid Idempotency-Key is required.");
    const ticket = parseTicket(await readJson(req));
    if (!ticket) throw new HttpError(400, "invalid_request", "The request is not valid.");
    const retryAfter = submissions.hit(session.subject);
    if (retryAfter) throw new HttpError(429, "rate_limited", "Too many requests. Please wait.", retryAfter);
    // Membership is checked against what the identity provider said, never against the form.
    const organization = session.organizations.find((item) => item.id === ticket.organizationId);
    if (!organization) throw new HttpError(403, "forbidden_origin", "You can't raise requests for that organization.");

    // Keys belong to a person, so one user can never replay or probe another's.
    const scopedKey = digest(`${session.subject}\n${key}`);
    const fingerprint = tickets.fingerprint(ticket);
    const receipt = (reference: string, receivedAt: string): TicketReceipt => ({ reference, status: "received", receivedAt });
    const existing = tickets.findByKey(scopedKey);
    if (existing) {
      if (existing.fingerprint !== fingerprint) throw new HttpError(409, "conflict", "This request has changed.");
      return send(res, 200, receipt(existing.reference, new Date(existing.receivedAt).toISOString()));
    }

    const handoffCookie = readCookie(req, HANDOFF_COOKIE);
    const handoff = ticket.draftVersion > 0 ? handoffs.redeem(handoffCookie, session.subject) : null;
    if (ticket.draftVersion > 0 && handoff?.draftVersion !== ticket.draftVersion) {
      throw new HttpError(409, "conflict", "The details from the chat have expired. Please check them and send again.");
    }
    const summary = redact(ticket.summary.trim());
    if (!summary) throw new HttpError(422, "invalid_request", "Describe what is happening.");

    const reference = `ZS-${randomBytes(5).toString("hex").toUpperCase()}`;
    const receivedAt = new Date(now()).toISOString();
    tickets.insert(randomUUID(), scopedKey, fingerprint, {
      reference,
      receivedAt,
      queue: `support-${ticket.serviceId}`,
      routingReason: `service selected by the client; impact hint "${ticket.impactHint}" is not a severity`,
      locale: "en-US",
      noticeVersion: "portal",
      consultation: {
        organizationId: organization.id,
        organizationName: organization.name,
        requestedBy: session.name,
        subject: session.subject,
        serviceId: ticket.serviceId,
        impactHint: ticket.impactHint,
        summary,
      },
      excerpts: ticket.includeExcerpts && handoff ? handoff.excerpts : [],
    });
    handoffs.consume(handoffCookie, session.subject);
    log({ event: "ticket_received", reference });
    onReceived?.();
    send(res, 201, receipt(reference, receivedAt));
  }

  async function handle(req: IncomingMessage, res: ServerResponse, path: string): Promise<boolean> {
    if (!path.startsWith(`${SUPPORT_PREFIX}/`)) return false;
    if (!enabled()) throw new HttpError(503, "unavailable", "Support sign-in is unavailable.");

    if (req.method === "GET" && path === `${SUPPORT_PREFIX}/auth/login`) await login(req, res);
    else if (req.method === "GET" && path === `${SUPPORT_PREFIX}/auth/callback`) await callback(req, res);
    else if (req.method === "GET" && path === `${SUPPORT_PREFIX}/me`) {
      assertTrustedRead(req, allowedOrigins);
      const [, { name, organizations, csrfToken }] = currentSession(req);
      send(res, 200, { name, organizations, csrfToken } satisfies PortalUser);
    } else if (req.method === "POST" && path === `${SUPPORT_PREFIX}/handoffs/redeem`) {
      const [, session] = writingSession(req);
      await readJson(req);
      const handoff = handoffs.redeem(readCookie(req, HANDOFF_COOKIE), session.subject);
      if (!handoff) throw new HttpError(404, "not_found", "There is nothing to carry over.");
      send(res, 200, handoff);
    } else if (req.method === "POST" && path === `${SUPPORT_PREFIX}/tickets`) await submit(req, res);
    else if (req.method === "POST" && path === `${SUPPORT_PREFIX}/auth/logout`) {
      const [id] = writingSession(req);
      await readJson(req);
      sessions.delete(id);
      res.setHeader("Set-Cookie", [
        cookie(SESSION_COOKIE, "", 0, secureCookies, "Strict"),
        cookie(HANDOFF_COOKIE, "", 0, secureCookies, "Lax"),
      ]);
      send(res, 204);
    } else if (req.method === "GET" && RECEIPT_PATH.test(path)) {
      assertTrustedRead(req, allowedOrigins);
      const [, session] = currentSession(req);
      const record = tickets.read(RECEIPT_PATH.exec(path)![1]);
      // One answer for "doesn't exist" and "isn't yours", so references can't be probed.
      const theirs =
        record?.consultation.subject === session.subject &&
        session.organizations.some((item) => item.id === record.consultation.organizationId);
      if (!record || !theirs) throw new HttpError(404, "not_found", "Not found.");
      send(res, 200, { reference: record.reference, status: "received", receivedAt: record.receivedAt } satisfies TicketReceipt);
    } else throw new HttpError(404, "not_found", "Not found.");
    return true;
  }

  function sweep() {
    for (const [id, flow] of flows) if (now() >= flow.expiresAt) flows.delete(id);
    for (const [id, session] of sessions) if (now() - session.lastSeenAt > SESSION_IDLE_MS) sessions.delete(id);
    handoffs.sweep();
    signIns.sweep();
    submissions.sweep();
  }

  return { handle, sweep };
}
