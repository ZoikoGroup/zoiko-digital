/** Small HTTP helpers shared by the public assistant and the support portal. */
import type { IncomingMessage, ServerResponse } from "node:http";
import { CLIENT_HEADER, type ErrorCode } from "../../shared/assistant/catalog.ts";
import { clientKey } from "./rateLimit.ts";

const MAX_BODY_BYTES = 16 * 1024;

export class HttpError extends Error {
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

export function send(res: ServerResponse, status: number, body?: object) {
  res.statusCode = status;
  if (body) res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(body ? JSON.stringify(body) : undefined);
}

export async function readBytes(req: IncomingMessage, limit: number): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    // Keep draining oversized bodies so the client can still read the 413.
    if (size <= limit) chunks.push(chunk);
  }
  if (size > limit) throw new HttpError(413, "payload_too_large", "Request body is too large.");
  return Buffer.concat(chunks);
}

export async function readJson(req: IncomingMessage): Promise<unknown> {
  const body = await readBytes(req, MAX_BODY_BYTES);
  try {
    return JSON.parse(body.toString("utf8"));
  } catch {
    throw new HttpError(400, "invalid_request", "Request body must be valid JSON.");
  }
}

export function readCookie(req: IncomingMessage, name: string): string | undefined {
  for (const part of (req.headers.cookie ?? "").split(";")) {
    const [key, ...value] = part.trim().split("=");
    if (key === name) return value.join("=");
  }
}

/** CSRF defence for state-changing requests: known origin, expected body type, custom header. */
export function assertTrustedWrite(
  req: IncomingMessage,
  allowedOrigins: string[],
  types: readonly string[] = ["application/json"],
) {
  const { origin } = req.headers;
  if (!origin || !allowedOrigins.includes(origin)) {
    throw new HttpError(403, "forbidden_origin", "This origin is not allowed.");
  }
  const type = req.headers["content-type"]?.split(";")[0].trim();
  if (req.headers[CLIENT_HEADER] !== "web" || !type || !types.includes(type)) {
    throw new HttpError(400, "invalid_request", "Missing required request headers.");
  }
}

/** For reads that carry a cookie: the custom header forces a CORS preflight. */
export function assertTrustedRead(req: IncomingMessage, allowedOrigins: string[]) {
  // Same-origin GETs carry no Origin header.
  const { origin } = req.headers;
  if ((origin && !allowedOrigins.includes(origin)) || req.headers[CLIENT_HEADER] !== "web") {
    throw new HttpError(403, "forbidden_origin", "This request is not allowed.");
  }
}

export function clientIp(req: IncomingMessage, trustProxy: boolean): string {
  if (trustProxy) {
    // The last entry is the one our own proxy appended; earlier ones can be forged.
    const forwarded = String(req.headers["x-forwarded-for"] ?? "").split(",").pop()?.trim();
    if (forwarded) return clientKey(forwarded);
  }
  return clientKey(req.socket.remoteAddress ?? "unknown");
}
