import {
  INTENT_IDS,
  MAX_MESSAGE_LENGTH,
  type IntentId,
  type MessageRequest,
} from "../../shared/assistant/catalog.ts";
import { FEEDBACK_REASONS, MAX_COMMENT, type FeedbackRequest } from "../../shared/assistant/lifecycle.ts";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LOCALE = /^[a-z]{2}(-[A-Z]{2})?$/;
const ALLOWED_KEYS = new Set(["clientMessageId", "intentId", "text", "locale", "configVersion"]);

/** Returns the parsed request, or null when the body does not match the contract exactly. */
export function parseMessageRequest(body: unknown): MessageRequest | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
  const record = body as Record<string, unknown>;
  if (Object.keys(record).some((key) => !ALLOWED_KEYS.has(key))) return null;

  const { clientMessageId, intentId, text, locale, configVersion } = record;
  if (typeof clientMessageId !== "string" || !UUID.test(clientMessageId)) return null;
  if (typeof locale !== "string" || !LOCALE.test(locale)) return null;
  if (typeof configVersion !== "string" || configVersion.length > 40) return null;
  if ((intentId === undefined) === (text === undefined)) return null;

  const base = { clientMessageId, locale, configVersion };
  if (intentId !== undefined) {
    return INTENT_IDS.includes(intentId as IntentId) ? { ...base, intentId: intentId as IntentId } : null;
  }
  if (typeof text !== "string" || !text.trim() || text.length > MAX_MESSAGE_LENGTH) return null;
  return { ...base, text };
}

const FEEDBACK_KEYS = new Set(["rating", "reason", "comment", "includeExchange"]);

export function parseFeedback(body: unknown): FeedbackRequest | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
  if (Object.keys(body).some((key) => !FEEDBACK_KEYS.has(key))) return null;
  const { rating, reason, comment, includeExchange } = body as Record<string, unknown>;
  if (rating !== "up" && rating !== "down") return null;
  if (reason !== undefined && !(typeof reason === "string" && Object.hasOwn(FEEDBACK_REASONS, reason))) return null;
  if (comment !== undefined && !(typeof comment === "string" && comment.length <= MAX_COMMENT)) return null;
  if (includeExchange !== undefined && typeof includeExchange !== "boolean") return null;
  return {
    rating,
    reason: reason as FeedbackRequest["reason"],
    comment: comment?.trim() || undefined,
    includeExchange,
  };
}
