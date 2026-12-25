/**
 * Durable storage for consultation requests, using the SQLite built into Node.
 * A request and its outbox entry are written in one transaction, so anything confirmed
 * to a visitor is also queued for delivery. Payloads are encrypted at rest.
 */
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

export interface Handoff {
  reference: string;
  receivedAt: string;
  queue: string;
  routingReason: string;
  locale: string;
  noticeVersion: string;
  consultation: Record<string, unknown>;
  excerpts: string[];
}

export interface Delivery {
  requestId: string;
  attempts: number;
  handoff: Handoff;
}

/** `question` and `answer` are present only when the visitor chose to share them. */
export interface Feedback {
  rating: "up" | "down";
  reason?: string;
  comment?: string;
  question?: string;
  answer?: string;
}

export interface RequestSummary {
  reference: string;
  receivedAt: string;
  queue: string;
  status: "pending" | "delivered" | "failed";
  attempts: number;
}

export function createStore(path: string, key: Buffer, now: () => number = Date.now) {
  if (key.length !== 32) throw new Error("The intake encryption key must be 32 bytes.");
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;
    PRAGMA busy_timeout = 5000;
    PRAGMA secure_delete = ON;
    CREATE TABLE IF NOT EXISTS requests (
      id TEXT PRIMARY KEY,
      reference TEXT NOT NULL UNIQUE,
      idempotency_key TEXT NOT NULL UNIQUE,
      fingerprint TEXT NOT NULL,
      queue TEXT NOT NULL,
      received_at INTEGER NOT NULL,
      payload BLOB NOT NULL
    );
    CREATE TABLE IF NOT EXISTS outbox (
      request_id TEXT PRIMARY KEY REFERENCES requests(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'pending',
      attempts INTEGER NOT NULL DEFAULT 0,
      next_attempt_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS feedback (
      session_id TEXT NOT NULL,
      message_id TEXT NOT NULL,
      saved_at INTEGER NOT NULL,
      payload BLOB NOT NULL,
      PRIMARY KEY (session_id, message_id)
    );
    PRAGMA foreign_keys = ON;
  `);

  function seal(value: unknown): Buffer {
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    const data = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
    return Buffer.concat([iv, cipher.getAuthTag(), data]);
  }

  function open<T = Handoff>(sealed: Uint8Array): T {
    const buffer = Buffer.from(sealed);
    const decipher = createDecipheriv("aes-256-gcm", key, buffer.subarray(0, 12));
    decipher.setAuthTag(buffer.subarray(12, 28));
    return JSON.parse(Buffer.concat([decipher.update(buffer.subarray(28)), decipher.final()]).toString("utf8"));
  }

  return {
    /** Keyed hash, so the stored fingerprint can't be used to guess contact details. */
    fingerprint: (value: unknown) => createHmac("sha256", key).update(JSON.stringify(value)).digest("base64"),

    findByKey(idempotencyKey: string) {
      return db
        .prepare("SELECT reference, fingerprint, received_at AS receivedAt FROM requests WHERE idempotency_key = ?")
        .get(idempotencyKey) as { reference: string; fingerprint: string; receivedAt: number } | undefined;
    },

    insert(id: string, idempotencyKey: string, fingerprint: string, handoff: Handoff): void {
      const at = Date.parse(handoff.receivedAt);
      db.exec("BEGIN IMMEDIATE");
      try {
        db.prepare("INSERT INTO requests VALUES (?, ?, ?, ?, ?, ?, ?)").run(
          id, handoff.reference, idempotencyKey, fingerprint, handoff.queue, at, seal(handoff),
        );
        db.prepare("INSERT INTO outbox (request_id, next_attempt_at) VALUES (?, ?)").run(id, at);
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },

    due(limit = 10): Delivery[] {
      const rows = db
        .prepare(
          `SELECT r.id, r.payload, o.attempts FROM outbox o JOIN requests r ON r.id = o.request_id
           WHERE o.status = 'pending' AND o.next_attempt_at <= ? ORDER BY o.next_attempt_at LIMIT ?`,
        )
        .all(now(), limit) as { id: string; payload: Uint8Array; attempts: number }[];
      return rows.map((row) => ({ requestId: row.id, attempts: row.attempts, handoff: open(row.payload) }));
    },

    delivered(requestId: string): void {
      db.prepare("UPDATE outbox SET status = 'delivered', attempts = attempts + 1 WHERE request_id = ?").run(requestId);
    },

    failed(requestId: string, retryAt: number | null): void {
      db.prepare("UPDATE outbox SET status = ?, attempts = attempts + 1, next_attempt_at = ? WHERE request_id = ?").run(
        retryAt === null ? "failed" : "pending", retryAt ?? now(), requestId,
      );
    },

    list(): RequestSummary[] {
      return db
        .prepare(
          `SELECT r.reference, r.received_at AS at, r.queue, o.status, o.attempts
           FROM requests r JOIN outbox o ON o.request_id = r.id ORDER BY r.received_at`,
        )
        .all()
        .map((row) => ({
          reference: row.reference as string,
          receivedAt: new Date(row.at as number).toISOString(),
          queue: row.queue as string,
          status: row.status as RequestSummary["status"],
          attempts: row.attempts as number,
        }));
    },

    read(reference: string): Handoff | undefined {
      const row = db.prepare("SELECT payload FROM requests WHERE reference = ?").get(reference);
      return row && open(row.payload as Uint8Array);
    },

    /** Withdrawal and erasure requests. */
    remove(reference: string): boolean {
      return db.prepare("DELETE FROM requests WHERE reference = ?").run(reference).changes > 0;
    },

    requeueFailed(): number {
      return Number(
        db.prepare("UPDATE outbox SET status = 'pending', attempts = 0, next_attempt_at = ? WHERE status = 'failed'").run(now())
          .changes,
      );
    },

    /** Deletes delivered requests older than the retention period. Undelivered ones are kept. */
    purge(olderThan: number): number {
      return Number(
        db.prepare(
          `DELETE FROM requests WHERE received_at < ? AND id IN (SELECT request_id FROM outbox WHERE status = 'delivered')`,
        ).run(olderThan).changes,
      );
    },

    /** One record per answer: rating again replaces it, including any earlier comment. */
    saveFeedback(sessionId: string, messageId: string, feedback: Feedback): void {
      db.prepare("INSERT OR REPLACE INTO feedback VALUES (?, ?, ?, ?)").run(sessionId, messageId, now(), seal(feedback));
    },

    /** Used when a visitor deletes their conversation. */
    deleteFeedback(sessionId: string): number {
      return Number(db.prepare("DELETE FROM feedback WHERE session_id = ?").run(sessionId).changes);
    },

    listFeedback(): (Feedback & { savedAt: string })[] {
      return db
        .prepare("SELECT saved_at AS at, payload FROM feedback ORDER BY saved_at")
        .all()
        .map((row) => ({ savedAt: new Date(row.at as number).toISOString(), ...open<Feedback>(row.payload as Uint8Array) }));
    },

    purgeFeedback(olderThan: number): number {
      return Number(db.prepare("DELETE FROM feedback WHERE saved_at < ?").run(olderThan).changes);
    },

    close: () => db.close(),
  };
}

export type Store = ReturnType<typeof createStore>;
