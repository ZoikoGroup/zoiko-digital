import {
  CLIENT_HEADER,
  type ConfigResponse,
  type ErrorCode,
  type MessageRequest,
  type SessionResponse,
  type StreamEvent,
} from "../../../shared/assistant/catalog";
import type {
  DeletionResponse,
  EndResponse,
  FeedbackRequest,
  SnapshotResponse,
  StopResponse,
} from "../../../shared/assistant/lifecycle";
import type { FieldErrors, SubmitRequest, SubmitResponse } from "../../../shared/assistant/consultation";
import type {
  Guide,
  HandoffRequest,
  HandoffResponse,
  PublicStatus,
  ServiceId,
  SupportEvent,
  Symptom,
} from "../../../shared/assistant/support";
import { API_BASE_URL, IN_BROWSER } from "./settings";

const TIMEOUT_MS = 15_000;
/** Longer than the server's answer timeout, so the server gets to report it. */
const STREAM_IDLE_MS = 35_000;

export class ApiError extends Error {
  code: ErrorCode;
  retryAfterSeconds: number;
  /** Validation messages by field, for rejected consultation requests. */
  fields?: FieldErrors;
  /** True when the server said no, so we know nothing was accepted. False when we can't tell. */
  rejected = false;

  constructor(code: ErrorCode, retryAfterSeconds = 0, fields?: FieldErrors) {
    super(code);
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
    this.fields = fields;
  }
}

async function toApiError(response: Response) {
  const failure = await response.json().catch(() => null);
  const retryAfter = Number(response.headers.get("Retry-After")) || 0;
  const error = new ApiError(failure?.error?.code ?? "unavailable", retryAfter, failure?.fields);
  // A proxy timing out says nothing about whether the request got through.
  error.rejected = response.status !== 502 && response.status !== 504;
  return error;
}

const write = (body: object, signal: AbortSignal, method = "POST"): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json", [CLIENT_HEADER]: "web" },
  body: JSON.stringify(body),
  credentials: "include",
  signal,
});

/** Runs `work` with a signal that aborts on the caller's request or after a period of silence. */
async function withTimeout<T>(
  timeoutMs: number,
  signal: AbortSignal | undefined,
  work: (signal: AbortSignal, keepAlive: () => void) => Promise<T>,
): Promise<T> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  let timer = setTimeout(abort, timeoutMs);
  const keepAlive = () => {
    clearTimeout(timer);
    timer = setTimeout(abort, timeoutMs);
  };
  signal?.addEventListener("abort", abort);

  try {
    return await work(controller.signal, keepAlive);
  } catch (error) {
    // Network failures, timeouts and unreadable responses all mean "unavailable".
    throw error instanceof ApiError ? error : new ApiError("unavailable");
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
}

function request<T>(path: string, signal?: AbortSignal, body?: object, method?: string): Promise<T> {
  return withTimeout(TIMEOUT_MS, signal, async (combined) => {
    const init: RequestInit = body
      ? write(body, combined, method)
      : { headers: { [CLIENT_HEADER]: "web" }, credentials: "include", signal: combined };
    const response = await fetch(`${API_BASE_URL}${path}`, init);
    if (!response.ok) throw await toApiError(response);
    return (response.status === 204 ? undefined : await response.json()) as T;
  });
}

const sessionPath = (sessionId: string, resource = "") =>
  `/sessions/${encodeURIComponent(sessionId)}${resource && `/${resource}`}`;

const local = () => import("./local");

export const fetchConfig = async (signal?: AbortSignal) =>
  IN_BROWSER ? (await local()).config : request<ConfigResponse>("/config", signal);

export const createSession = async (signal?: AbortSignal): Promise<SessionResponse> =>
  IN_BROWSER ? { sessionId: "browser", expiresAt: "" } : request<SessionResponse>("/sessions", signal, {});

export const sendFeedback = (sessionId: string, messageId: string, feedback: FeedbackRequest) =>
  request<void>(sessionPath(sessionId, `messages/${messageId}/feedback`), undefined, feedback, "PUT");

export const fetchSnapshot = (sessionId: string) => request<SnapshotResponse>(sessionPath(sessionId));

export const stopMessage = (sessionId: string, clientMessageId: string) =>
  request<StopResponse>(sessionPath(sessionId, `messages/${clientMessageId}/stop`), undefined, {});

export const endSession = async (sessionId: string) =>
  IN_BROWSER ? undefined : request<EndResponse>(sessionPath(sessionId, "end"), undefined, {});

export const deleteSession = async (sessionId: string) =>
  IN_BROWSER ? { receipt: "" } : request<DeletionResponse>(sessionPath(sessionId), undefined, {}, "DELETE");

export const fetchStatus = async (serviceId: ServiceId): Promise<PublicStatus> =>
  IN_BROWSER
    ? { serviceId, state: "unknown", freshness: "unavailable", incidents: [] }
    : request<PublicStatus>(`/public-status?serviceId=${serviceId}`);

export const fetchGuides = async (serviceId: ServiceId, symptom: Symptom) =>
  IN_BROWSER
    ? { guides: [] as Guide[] }
    : request<{ guides: Guide[] }>(`/support-guidance?serviceId=${serviceId}&symptom=${symptom}`);

export const sendSupportEvent = async (sessionId: string, event: SupportEvent) =>
  IN_BROWSER ? undefined : request<void>(sessionPath(sessionId, "support-events"), undefined, { event });

export const createHandoff = (sessionId: string, handoff: HandoffRequest) =>
  request<HandoffResponse>(sessionPath(sessionId, "support-handoffs"), undefined, handoff);

export function transcribe(sessionId: string, audio: Blob): Promise<{ text: string }> {
  return withTimeout(30_000, undefined, async (signal) => {
    const response = await fetch(`${API_BASE_URL}${sessionPath(sessionId, "transcriptions")}`, {
      method: "POST",
      headers: { "Content-Type": audio.type.split(";")[0], [CLIENT_HEADER]: "web" },
      body: audio,
      credentials: "include",
      signal,
    });
    if (!response.ok) throw await toApiError(response);
    return (await response.json()) as { text: string };
  });
}

export type FinalEvent = Extract<StreamEvent, { type: "final" }>;

/** Sends a message and reads the event stream until the validated final answer arrives. */
export function streamMessage(
  sessionId: string,
  message: MessageRequest,
  onDelta: (text: string) => void,
  signal: AbortSignal,
): Promise<FinalEvent> {
  if (IN_BROWSER) {
    return local().then(({ answer }) => ({
      type: "final",
      requestId: message.clientMessageId,
      sequence: 1,
      messageId: message.clientMessageId,
      ...answer(message),
    }));
  }
  return withTimeout(STREAM_IDLE_MS, signal, async (combined, keepAlive) => {
    const response = await fetch(`${API_BASE_URL}${sessionPath(sessionId, "messages")}`, write(message, combined));
    if (!response.ok || !response.body) throw await toApiError(response);

    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = "";
    let lastSequence = 0;
    for (;;) {
      const { done, value } = await reader.read();
      // The stream ended without a final answer.
      if (done) throw new ApiError("unavailable");
      keepAlive();
      buffer += value;
      const frames = buffer.split("\n\n");
      buffer = frames.pop()!;
      for (const frame of frames) {
        const event = JSON.parse(frame.replace(/^data: /, "")) as StreamEvent;
        // A replayed answer is a lone final event, so only the other events are order-checked.
        if (event.type !== "final" && event.sequence <= lastSequence) continue;
        lastSequence = event.sequence;
        if (event.type === "delta") onDelta(event.text);
        else if (event.type === "error") throw Object.assign(new ApiError(event.code), { rejected: true });
        else if (event.type === "final") {
          if (!Array.isArray(event.reply?.paragraphs) || !Array.isArray(event.reply.actions)) {
            throw new ApiError("unavailable");
          }
          void reader.cancel();
          return event;
        }
      }
    }
  });
}

/** Safe to repeat with the same key: the server stores the request only once. */
export function submitConsultation(sessionId: string, idempotencyKey: string, body: SubmitRequest) {
  return withTimeout(TIMEOUT_MS, undefined, async (signal) => {
    const init = write(body, signal);
    const response = await fetch(`${API_BASE_URL}${sessionPath(sessionId, "consultations")}`, {
      ...init,
      headers: { ...init.headers, "Idempotency-Key": idempotencyKey },
    });
    if (!response.ok) throw await toApiError(response);
    const result = (await response.json()) as SubmitResponse;
    // Never show success without the server's reference.
    if (result.status !== "received" || !result.reference) throw new ApiError("unavailable");
    return result;
  });
}
