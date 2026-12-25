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

export interface PortalConfig {
  issuer: string;
  clientId: string;
  clientSecret?: string;
  redirectUri: string;
  organizationsClaim: string;
  portalUrl: string;
  /** Null stores tickets without sending them (development only). */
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
  answers:
    | ({ model: string; effort: "low" | "medium" | "high" } & (
        | { provider: "anthropic" }
        | { provider: "groq"; apiKey: string }
        | { provider: "gemini"; apiKey: string }
      ))
    | null;
  /** Speech-to-text for the microphone. Needs Groq. */
  voice: boolean;
  /** The Groq key, which transcribes recordings whichever provider writes the answers. */
  transcriptionKey?: string;
  /** Encrypted database. Null means no comments are collected and the form is off. */
  storage: StorageConfig | null;
  /** Null switches the consultation form off. */
  intake: IntakeConfig | null;
  submissionsPerMinutePerIp: number;
  /** Every request from one client, whatever it is. */
  requestsPerMinutePerIp: number;
  /** Model calls per UTC day, across all visitors. */
  dailyAnswerLimit: number;
  /** Share of visitors who are shown the assistant. */
  rolloutPercent: number;
  /** Public support triage. */
  support: { feedUrl: string | null; pageUrl: string | null; maxAgeMs: number };
  /** Null unless switched on deliberately and fully configured: private features stay off. */
  portal: PortalConfig | null;
  /** JSON file that changes the switches while running. Null means restart to change them. */
  controlFile: string | null;
  /** Bearer token for GET /metrics. Null hides the endpoint. */
  metricsToken: string | null;
}

function wholeNumber(env: NodeJS.ProcessEnv, name: string, fallback: number, max = Number.MAX_SAFE_INTEGER): number {
  const value = env[name] ? Number(env[name]) : fallback;
  if (!Number.isInteger(value) || value < 0 || value > max) throw new Error(`${name} must be a whole number from 0 to ${max}.`);
  return value;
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

function loadPortal(env: NodeJS.ProcessEnv, production: boolean): PortalConfig | null {
  // Off unless someone decides otherwise, after the security review.
  if (env.SUPPORT_PORTAL_ENABLED !== "true") return null;
  const need = (name: string) => {
    const value = env[name];
    if (!value) throw new Error(`${name} is required when the support portal is on.`);
    return value;
  };
  const portal: PortalConfig = {
    issuer: need("OIDC_ISSUER"),
    clientId: need("OIDC_CLIENT_ID"),
    clientSecret: env.OIDC_CLIENT_SECRET || undefined,
    redirectUri: need("OIDC_REDIRECT_URI"),
    organizationsClaim: env.OIDC_ORGANIZATIONS_CLAIM || "organizations",
    portalUrl: need("SUPPORT_PORTAL_URL"),
    webhook: env.SUPPORT_WEBHOOK_URL ? { url: env.SUPPORT_WEBHOOK_URL, secret: env.SUPPORT_WEBHOOK_SECRET } : null,
  };
  if (production) {
    need("SUPPORT_WEBHOOK_URL");
    need("INTAKE_ENCRYPTION_KEY");
    for (const url of [portal.issuer, portal.redirectUri, portal.portalUrl, portal.webhook!.url]) {
      if (!url.startsWith("https://")) throw new Error(`The support portal needs https addresses in production: ${url}`);
    }
  }
  return portal;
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
  // A Gemini key selects Gemini, then a Groq key selects Groq; otherwise Claude is used.
  const geminiKey = env.GEMINI_API_KEY;
  const groqKey = env.GROQ_API_KEY;
  const answersOn =
    env.ASSISTANT_ANSWERS === "true" ||
    (env.ASSISTANT_ANSWERS !== "false" && Boolean(geminiKey || groqKey || env.ANTHROPIC_API_KEY || env.ANTHROPIC_AUTH_TOKEN));
  const answers: ServerConfig["answers"] = !answersOn
    ? null
    : geminiKey
      ? { provider: "gemini", apiKey: geminiKey, model: env.ASSISTANT_MODEL || "gemini-4-hydrogen", effort }
      : groqKey
      ? { provider: "groq", apiKey: groqKey, model: env.ASSISTANT_MODEL || "openai/gpt-oss-120b", effort }
      : { provider: "anthropic", model: env.ASSISTANT_MODEL || "claude-opus-5-6", effort };

  const metricsToken = env.METRICS_TOKEN || null;
  if (metricsToken && production && metricsToken.length < 24) throw new Error("METRICS_TOKEN must be at least 24 characters.");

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
    maxConcurrentAnswers: wholeNumber(env, "ASSISTANT_MAX_CONCURRENT_ANSWERS", 20),
    answerTimeoutMs: 30_000,
    intake: loadIntake(env, production),
    storage: loadStorage(env, production),
    submissionsPerMinutePerIp: 5,
    requestsPerMinutePerIp: 300,
    dailyAnswerLimit: wholeNumber(env, "ASSISTANT_DAILY_ANSWER_LIMIT", 1000),
    rolloutPercent: wholeNumber(env, "ASSISTANT_ROLLOUT_PERCENT", 100, 100),
    support: {
      feedUrl: env.STATUS_FEED_URL || null,
      pageUrl: env.STATUS_PAGE_URL || null,
      maxAgeMs: wholeNumber(env, "STATUS_MAX_AGE_SECONDS", 600) * 1000,
    },
    portal: loadPortal(env, production),
    controlFile: env.ASSISTANT_CONTROL_FILE || null,
    metricsToken,
    answers,
    voice: answers !== null && Boolean(groqKey) && env.ASSISTANT_VOICE !== "false",
    transcriptionKey: groqKey,
  };
}
