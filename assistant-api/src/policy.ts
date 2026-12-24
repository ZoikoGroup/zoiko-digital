/** Deterministic checks on generated text. These hold even if the model ignores its instructions. */
import { CONTACT_EMAIL } from "../../shared/assistant/catalog.ts";
import { NO_ANSWER } from "./model.ts";

const FORBIDDEN: RegExp[] = [
  new RegExp(NO_ANSWER),
  // Money
  /[$£€₹]\s?\d|\b\d[\d,.]*\s?(usd|gbp|eur|inr|dollars?|pounds?|euros?|rupees?)\b/i,
  // Promises
  /\bguarantee(s|d)?\b|\bSLAs?\b|\buptime\b|\b(ISO|SOC)[ -]?\d/i,
  // Links are only ever added by the server from its allowlist.
  /https?:\/\/|www\./i,
];

export function breaksPolicy(text: string): boolean {
  if (FORBIDDEN.some((pattern) => pattern.test(text))) return true;
  const emails = text.match(/[\w.+-]+@[\w-]+\.[\w.-]*\w/g) ?? [];
  return emails.some((email) => email.toLowerCase() !== CONTACT_EMAIL);
}

const numbers = (text: string): string[] => (text.match(/\d+(?:[.,]\d+)*/g) ?? []).map((n) => n.replaceAll(",", ""));

/** Every figure in the answer must appear in a passage the answer cites. */
export function hasUnsupportedNumbers(answer: string, cited: string[]): boolean {
  const supported = new Set(cited.flatMap(numbers));
  return numbers(answer).some((n) => !supported.has(n));
}
