/**
 * One-time, short-lived carriers of the summary a visitor approved, from the public chat to the
 * portal. The browser holds only a secret cookie; nothing goes in a URL. Held in memory.
 */
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { HandoffSummary } from "../../../shared/assistant/support.ts";

export const HANDOFF_TTL_MS = 10 * 60_000;
const MAX_PENDING = 5_000;

interface Record_ {
  secretHash: Buffer;
  expiresAt: number;
  /** Set on first redemption. After that only the same person can see it. */
  subject?: string;
  summary: HandoffSummary;
}

const hash = (value: string) => createHash("sha256").update(value).digest();

export function createHandoffs(now: () => number = Date.now) {
  const pending = new Map<string, Record_>();

  function lookup(cookie: string | undefined): [string, Record_] | null {
    const [id, secret] = (cookie ?? "").split(".");
    const record = pending.get(id);
    if (!record || !secret || !timingSafeEqual(hash(secret), record.secretHash)) return null;
    if (now() >= record.expiresAt) {
      pending.delete(id);
      return null;
    }
    return [id, record];
  }

  return {
    /** Returns the cookie value that binds this handoff to the visitor's browser. */
    create(summary: HandoffSummary): { cookie: string; expiresAt: number } | null {
      if (pending.size >= MAX_PENDING) this.sweep();
      if (pending.size >= MAX_PENDING) return null;
      const id = randomBytes(16).toString("base64url");
      const secret = randomBytes(32).toString("base64url");
      const expiresAt = now() + HANDOFF_TTL_MS;
      pending.set(id, { secretHash: hash(secret), expiresAt, summary });
      return { cookie: `${id}.${secret}`, expiresAt };
    },

    /** Binds it to the signed-in person. Anyone else, or another browser, gets nothing. */
    redeem(cookie: string | undefined, subject: string): HandoffSummary | null {
      const found = lookup(cookie);
      if (!found) return null;
      const [, record] = found;
      if (record.subject !== undefined && record.subject !== subject) return null;
      record.subject = subject;
      return record.summary;
    },

    /** Once submitted it can't be used again. */
    consume(cookie: string | undefined, subject: string): void {
      const found = lookup(cookie);
      if (found && found[1].subject === subject) pending.delete(found[0]);
    },

    sweep(): void {
      for (const [id, record] of pending) if (now() >= record.expiresAt) pending.delete(id);
    },
  };
}

export type Handoffs = ReturnType<typeof createHandoffs>;
