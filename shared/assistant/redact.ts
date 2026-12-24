/**
 * Removes obvious secrets from free text. Shared so the excerpt preview a visitor approves
 * in the widget is exactly what the server stores.
 */
const PATTERNS: [RegExp, string][] = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(-----END [A-Z ]*PRIVATE KEY-----|$)/g, "[private key removed]"],
  [/\beyJ[\w-]{8,}\.[\w-]{8,}\.[\w-]{8,}\b/g, "[token removed]"],
  [/\b(sk|pk|rk|ghp|gho|xox[abp]|AKIA)[-_]?[A-Za-z0-9_-]{12,}\b/g, "[key removed]"],
  [/\b(password|passwd|pwd|passcode|secret|api[ _-]?key|token)(\s*(is|[:=])\s*)\S+/gi, "$1$2[removed]"],
  [/\b(?:\d[ -]?){13,19}\b/g, "[number removed]"],
];

export const redact = (text: string): string =>
  PATTERNS.reduce((result, [pattern, replacement]) => result.replace(pattern, replacement), text);
