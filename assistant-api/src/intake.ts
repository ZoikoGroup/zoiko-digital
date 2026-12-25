/** Accepts a reviewed consultation request and stores it durably exactly once. */
import { randomBytes, randomUUID } from "node:crypto";
import {
  EMPTY_CONSULTATION,
  NOTICE_VERSION,
  validateConsultation,
  type Consultation,
  type FieldErrors,
  type SubmitResponse,
} from "../../shared/assistant/consultation.ts";
import { redact } from "../../shared/assistant/redact.ts";
import { route } from "./routing.ts";
import type { Store } from "./store.ts";

export type SubmitResult =
  | { status: 201 | 200; body: SubmitResponse }
  | { status: 400 }
  | { status: 409 }
  | { status: 422; fields: FieldErrors };

const FIELDS = Object.keys(EMPTY_CONSULTATION);

/** Accepts exactly the contract: unknown fields and wrong types are rejected. */
function parse(body: unknown): { consultation: Consultation; noticeVersion: string } | null {
  if (typeof body !== "object" || body === null) return null;
  const { consultation, noticeVersion, ...rest } = body as Record<string, unknown>;
  if (Object.keys(rest).length > 0 || typeof noticeVersion !== "string") return null;
  if (typeof consultation !== "object" || consultation === null) return null;

  const record = consultation as Record<string, unknown>;
  if (Object.keys(record).length !== FIELDS.length) return null;
  for (const field of FIELDS) {
    const value = record[field];
    const valid =
      field === "excerptIds"
        ? Array.isArray(value) && value.every((id) => typeof id === "string")
        : typeof value === "string";
    if (!valid) return null;
  }
  if (record.kind !== "project" && record.kind !== "contact") return null;
  return { consultation: record as unknown as Consultation, noticeVersion };
}

export function createIntake(store: Store, now: () => number = Date.now) {
  return function submit(
    idempotencyKey: string,
    body: unknown,
    /** The visitor's own redacted messages in this session, by client message ID. */
    excerpts: ReadonlyMap<string, string>,
    locale = "en-US",
  ): SubmitResult {
    const request = parse(body);
    if (!request) return { status: 400 };

    // A retry is recognised first, so it still works after the session that made it has expired.
    const fingerprint = store.fingerprint(request);
    const existing = store.findByKey(idempotencyKey);
    if (existing) {
      if (existing.fingerprint !== fingerprint) return { status: 409 };
      return {
        status: 200,
        body: { reference: existing.reference, status: "received", receivedAt: new Date(existing.receivedAt).toISOString() },
      };
    }
    // The visitor must have seen the current privacy notice.
    if (request.noticeVersion !== NOTICE_VERSION) return { status: 409 };

    const { excerptIds, ...consultation } = request.consultation;
    const errors = validateConsultation(request.consultation);
    if (excerptIds.some((id) => !excerpts.has(id))) {
      errors.excerptIds = "Some selected messages are no longer available. Please choose again.";
    }
    if (Object.keys(errors).length > 0) return { status: 422, fields: errors };

    const reference = `ZD-${randomBytes(5).toString("hex").toUpperCase()}`;
    const receivedAt = new Date(now()).toISOString();
    const { queue, reason } = route(request.consultation);

    // Free text is redacted and empty fields are left out of what staff receive.
    const cleaned = Object.fromEntries(
      Object.entries(consultation)
        .map(([field, value]) => [field, field === "details" || field === "context" ? redact(value.trim()) : value.trim()])
        .filter(([field, value]) => value && !(field === "currency" && !consultation.budgetMin && !consultation.budgetMax)),
    );

    store.insert(randomUUID(), idempotencyKey, fingerprint, {
      reference,
      receivedAt,
      queue,
      routingReason: reason,
      locale,
      noticeVersion: request.noticeVersion,
      consultation: cleaned,
      excerpts: excerptIds.map((id) => excerpts.get(id)!),
    });
    return { status: 201, body: { reference, status: "received", receivedAt } };
  };
}

export type Intake = ReturnType<typeof createIntake>;
