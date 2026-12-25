import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import type { StreamEvent } from "../../shared/assistant/catalog.ts";
import type { Rating } from "../../shared/assistant/lifecycle.ts";

const MAX_MESSAGES_PER_SESSION = 200;
const MAX_HISTORY_TURNS = 12;

export type FinalEvent = Extract<StreamEvent, { type: "final" }>;

export interface Session {
  id: string;
  tokenHash: Buffer;
  createdAt: number;
  lastSeenAt: number;
  /** Messages by clientMessageId, so retries never create a second turn. `final` is absent while in progress. */
  replies: Map<string, { fingerprint: string; final?: FinalEvent }>;
  /** Recent redacted exchanges, for follow-up questions. Held only as long as the session. */
  history: { role: "user" | "assistant"; content: string }[];
  /** The visitor's own redacted messages, which they may choose to attach to a request. */
  excerpts: Map<string, string>;
  /** The answer being generated, if any: one at a time per session. */
  active: { clientMessageId: string; controller: AbortController } | null;
  /** Messages whose answer was stopped, so repeating a stop request reports the same thing. */
  stopped: Set<string>;
  /** Ratings by server message ID. */
  ratings: Map<string, Rating>;
  /** An ended conversation keeps nothing but the ability to delete it. */
  ended: boolean;
  version: number;
  lastSeq: number;
}

/** What remains of a deleted session: enough to repeat the receipt to its owner, and nothing else. */
interface Tombstone {
  tokenHash: Buffer;
  receipt: string;
  completedAt: string;
  expiresAt: number;
}

const hash = (token: string) => createHash("sha256").update(token).digest();

/**
 * In-memory store: sessions are lost on restart and are not shared between instances.
 * Replace with a database-backed store before running more than one instance.
 */
export class SessionStore {
  #sessions = new Map<string, Session>();
  #tombstones = new Map<string, Tombstone>();
  #idleMs: number;
  #absoluteMs: number;
  #maxSessions: number;
  #now: () => number;

  constructor(options: { idleMs: number; absoluteMs: number; maxSessions: number; now: () => number }) {
    this.#idleMs = options.idleMs;
    this.#absoluteMs = options.absoluteMs;
    this.#maxSessions = options.maxSessions;
    this.#now = options.now;
  }

  /** Returns null when the store is full. */
  create(): { session: Session; token: string } | null {
    if (this.#sessions.size >= this.#maxSessions) this.sweep();
    if (this.#sessions.size >= this.#maxSessions) return null;

    const token = randomBytes(32).toString("base64url");
    const now = this.#now();
    const session: Session = {
      id: randomUUID(),
      tokenHash: hash(token),
      createdAt: now,
      lastSeenAt: now,
      replies: new Map(),
      history: [],
      excerpts: new Map(),
      active: null,
      stopped: new Set(),
      ratings: new Map(),
      ended: false,
      version: 0,
      lastSeq: 0,
    };
    this.#sessions.set(session.id, session);
    return { session, token };
  }

  /** Looks up a live session owned by the token holder and extends its idle window. */
  resume(id: string, token: string | undefined): Session | null {
    const session = this.#sessions.get(id);
    if (!session) return null;
    if (this.#isExpired(session)) {
      this.#sessions.delete(id);
      return null;
    }
    if (!token || !timingSafeEqual(hash(token), session.tokenHash)) return null;
    session.lastSeenAt = this.#now();
    return session;
  }

  expiresAt(session: Session): number {
    return Math.min(session.lastSeenAt + this.#idleMs, session.createdAt + this.#absoluteMs);
  }

  isFull(session: Session): boolean {
    return session.replies.size >= MAX_MESSAGES_PER_SESSION;
  }

  /** Stops any answer and discards the conversation's content. */
  end(session: Session): void {
    session.active?.controller.abort();
    if (session.ended) return;
    session.ended = true;
    session.version += 1;
    session.replies.clear();
    session.excerpts.clear();
    session.ratings.clear();
    session.stopped.clear();
    session.history.length = 0;
  }

  /** Removes the session, leaving a receipt that only its owner or the receipt holder can read. */
  delete(session: Session): { receipt: string; completedAt: string } {
    this.end(session);
    this.#sessions.delete(session.id);
    const now = this.#now();
    const tombstone = {
      tokenHash: session.tokenHash,
      receipt: randomBytes(18).toString("base64url"),
      completedAt: new Date(now).toISOString(),
      expiresAt: now + this.#absoluteMs,
    };
    this.#tombstones.set(session.id, tombstone);
    return { receipt: tombstone.receipt, completedAt: tombstone.completedAt };
  }

  /** For a repeated delete request, after the session itself has gone. */
  deletionOf(id: string, token: string | undefined): { receipt: string; completedAt: string } | null {
    const tombstone = this.#tombstones.get(id);
    if (!tombstone || !token || !timingSafeEqual(hash(token), tombstone.tokenHash)) return null;
    return { receipt: tombstone.receipt, completedAt: tombstone.completedAt };
  }

  deletionByReceipt(receipt: string): { completedAt: string } | null {
    for (const tombstone of this.#tombstones.values()) {
      if (tombstone.receipt === receipt && this.#now() < tombstone.expiresAt) return { completedAt: tombstone.completedAt };
    }
    return null;
  }

  addToHistory(session: Session, question: string, answer: string): void {
    session.history.push({ role: "user", content: question }, { role: "assistant", content: answer });
    session.history.splice(0, session.history.length - MAX_HISTORY_TURNS);
  }

  sweep(): void {
    for (const [id, session] of this.#sessions) {
      if (this.#isExpired(session)) this.#sessions.delete(id);
    }
    for (const [id, tombstone] of this.#tombstones) {
      if (this.#now() >= tombstone.expiresAt) this.#tombstones.delete(id);
    }
  }

  #isExpired(session: Session): boolean {
    return this.#now() >= this.expiresAt(session);
  }
}
