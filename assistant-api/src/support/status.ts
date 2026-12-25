/**
 * Public service status, read from a feed the operations team publishes. It never guesses: with no
 * feed, a broken one or an old one, it says so instead of reporting that things are fine.
 *
 * Feed format:
 *   { "observedAt": ISO time,
 *     "services": { "web_app": "operational" | "degraded" | "outage", ... },
 *     "incidents": [{ "id", "title", "services": ["web_app"], "updatedAt", "url"? }] }
 */
import { SUPPORT_SERVICES, type PublicStatus, type ServiceId } from "../../../shared/assistant/support.ts";

export interface StatusOptions {
  feedUrl: string | null;
  /** Public status page. Incident links must be on the same origin. */
  pageUrl: string | null;
  maxAgeMs: number;
}

const CACHE_MS = 30_000;
const STATES = new Set(["operational", "degraded", "outage"]);

interface Feed {
  observedAt: number;
  services: Record<string, unknown>;
  incidents: Record<string, unknown>[];
}

function parseFeed(value: unknown): Feed | null {
  const feed = value as { observedAt?: unknown; services?: unknown; incidents?: unknown } | null;
  const observedAt = Date.parse(String(feed?.observedAt));
  if (!feed || Number.isNaN(observedAt) || typeof feed.services !== "object" || !feed.services) return null;
  if (!Array.isArray(feed.incidents)) return null;
  return { observedAt, services: feed.services as Feed["services"], incidents: feed.incidents };
}

export function createStatusSource(
  { feedUrl, pageUrl, maxAgeMs }: StatusOptions,
  now: () => number = Date.now,
  get: typeof fetch = fetch,
) {
  let cached: { at: number; feed: Promise<Feed | null> } | null = null;

  function load(): Promise<Feed | null> {
    if (!feedUrl) return Promise.resolve(null);
    if (!cached || now() - cached.at >= CACHE_MS) {
      const feed = get(feedUrl, { redirect: "error", signal: AbortSignal.timeout(4_000) })
        .then(async (response) => (response.ok ? parseFeed(await response.json()) : null))
        .catch(() => null);
      cached = { at: now(), feed };
    }
    return cached.feed;
  }

  const sameOrigin = (url: unknown) => {
    try {
      return pageUrl && typeof url === "string" && new URL(url).origin === new URL(pageUrl).origin ? url : undefined;
    } catch {
      return undefined;
    }
  };

  return async function status(serviceId: ServiceId): Promise<PublicStatus> {
    const source = pageUrl ?? undefined;
    const feed = await load();
    // A time from the future means the clocks or the feed can't be trusted.
    if (!feed || !Object.hasOwn(SUPPORT_SERVICES, serviceId) || feed.observedAt > now() + 60_000) {
      return { serviceId, freshness: "unavailable", state: "unknown", incidents: [], sourceUrl: source };
    }
    const fresh = now() - feed.observedAt <= maxAgeMs;
    const incidents = feed.incidents.flatMap((incident) =>
      typeof incident?.id === "string" &&
      typeof incident.title === "string" &&
      typeof incident.updatedAt === "string" &&
      Array.isArray(incident.services) &&
      incident.services.includes(serviceId)
        ? [{ id: incident.id, title: incident.title.slice(0, 200), updatedAt: incident.updatedAt, url: sameOrigin(incident.url) }]
        : [],
    );
    const reported = feed.services[serviceId];
    return {
      serviceId,
      freshness: fresh ? "current" : "stale",
      state: fresh && typeof reported === "string" && STATES.has(reported) ? (reported as PublicStatus["state"]) : "unknown",
      incidents: fresh ? incidents : [],
      observedAt: new Date(feed.observedAt).toISOString(),
      sourceUrl: source,
    };
  };
}
