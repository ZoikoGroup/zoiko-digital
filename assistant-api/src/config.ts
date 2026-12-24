import { randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

export interface StorageConfig {
  databasePath: string;
  encryptionKey: () => Buffer;
  /** Feedback and delivered requests are deleted after this many days. Null keeps them until removed by hand. */
  retentionDays: number | null;
}

export interface IntakeConfig {
  /** Null means requests are stored but not sent anywhere (development only). */
  webhook: { url: string; secret?: string } | null;
}

export interface ServerConfig {
  port: number;
  /** Kill switch: when false the widget shows the unavailable state. */
  enabled: boolean;
  allowedOrigins: string[];
  secureCookies: boolean;
  /** Read the client IP from X-Forwarded-For. Only enable behind a proxy that sets it. */
  trustProxy: boolean;
  sessionIdleMs: number;
  sessionAbsoluteMs: number;
  maxSessions: number;
  sessionsPerMinutePerIp: number;
  messagesPerMinutePerSession: number;
  /** Typed questions per client per minute: these cost money. */
  questionsPerMinutePerIp: number;
  maxConcurrentAnswers: number;
  answerTimeoutMs: number;
  /** Null when no model credentials are configured: typed questions then get fixed copy. */
  answers: { model: string; effort: "low" | "medium" | "high" } | null;
  /** Encrypted database. Null means no comments are collected and the form is off. */
  storage: StorageConfig | null;
  /** Null switches the consultation form off. */
  intake: IntakeConfig | null;
  submissionsPerMinutePerIp: number;
}

/** Development convenience: a random key kept beside the database, so restarts can still read it. */
function developmentKey(databasePath: string): Buffer {
  const file = `${databasePath}.key`;
  try {
    return Buffer.from(readFileSync(file, "utf8"), "base64");
  } catch {
    const key = randomBytes(32);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, key.toString("base64"), { mode: 0o600, flag: "wx" });
    return key;
  }
}

function loadIntake(env: NodeJS.ProcessEnv, production: boolean): IntakeConfig | null {
  if (env.INTAKE_ENABLED === "false") return null;
  const url = env.CRM_WEBHOOK_URL;
  // Never tell a real visitor "received" if nothing delivers the request to a person.
  if (production && !url) return null;
  if (url && production && !url.startsWith("https://")) throw new Error("CRM_WEBHOOK_URL must use https.");
  if (production && !env.INTAKE_ENCRYPTION_KEY) throw new Error("INTAKE_ENCRYPTION_KEY is required in production.");
  return { webhook: url ? { url, secret: env.CRM_WEBHOOK_SECRET } : null };
}

function loadStorage(env: NodeJS.ProcessEnv, production: boolean): StorageConfig | null {
  const databasePath = env.INTAKE_DATABASE ?? fileURLToPath(new URL("../data/intake.db", import.meta.url));
  const configured = env.INTAKE_ENCRYPTION_KEY;
  if (production && !configured) return null;

  const days = env.INTAKE_RETENTION_DAYS ? Number(env.INTAKE_RETENTION_DAYS) : null;
  if (days !== null && !(Number.isInteger(days) && days > 0)) throw new Error("INTAKE_RETENTION_DAYS must be a positive number.");

  return {
    databasePath,
    encryptionKey: () => (configured ? Buffer.from(configured, "base64") : developmentKey(databasePath)),
    retentionDays: days,
  };
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): ServerConfig {
  const production = env.NODE_ENV === "production";
  const allowedOrigins = (env.ALLOWED_ORIGINS ?? (production ? "" : "http://localhost:3000"))
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (allowedOrigins.length === 0) {
    throw new Error("ALLOWED_ORIGINS must list at least one origin in production.");
  }

  const port = Number(env.PORT ?? 8787);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`PORT is not a valid port number: ${env.PORT}`);
  }

  const effort = env.ASSISTANT_EFFORT ?? "low";
  if (effort !== "low" && effort !== "medium" && effort !== "high") {
    throw new Error("ASSISTANT_EFFORT must be low, medium or high.");
  }
  // ASSISTANT_ANSWERS=true covers credentials the SDK finds on its own, such as an `ant auth login` profile.
  const answersOn =
    env.ASSISTANT_ANSWERS === "true" ||
    (env.ASSISTANT_ANSWERS !== "false" && Boolean(env.ANTHROPIC_API_KEY || env.ANTHROPIC_AUTH_TOKEN));

  return {
    port,
    enabled: env.ASSISTANT_ENABLED !== "false",
    allowedOrigins,
    secureCookies: production,
    trustProxy: env.TRUST_PROXY === "true",
    sessionIdleMs: 30 * 60_000,
    sessionAbsoluteMs: 24 * 60 * 60_000,
    maxSessions: 10_000,
    sessionsPerMinutePerIp: 20,
    messagesPerMinutePerSession: 20,
    questionsPerMinutePerIp: 20,
    maxConcurrentAnswers: 20,
    answerTimeoutMs: 30_000,
    intake: loadIntake(env, production),
    storage: loadStorage(env, production),
    submissionsPerMinutePerIp: 5,
    answers: answersOn ? { model: env.ASSISTANT_MODEL || "claude-opus-5-6", effort } : null,
  };
}
