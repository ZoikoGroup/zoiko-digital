import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { API_PREFIX, INTENT_IDS, ROUTES } from "../../shared/assistant/catalog.ts";
import { loadConfig } from "../src/config.ts";
import { final, message, ORIGIN, start } from "./helpers.ts";

describe("config and health", () => {
  it("reports configuration with caching disabled", async () => {
    const { base } = await start();
    const res = await fetch(`${base}${API_PREFIX}/config`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.equal(((await res.json()) as { enabled: boolean }).enabled, true);
    assert.equal((await fetch(`${base}/healthz`)).status, 200);
  });

  it("honours the kill switch", async () => {
    const api = await start({ enabled: false });
    const res = await fetch(`${api.base}${API_PREFIX}/sessions`, { method: "POST", headers: api.headers, body: "{}" });
    assert.equal(res.status, 503);
  });

  it("requires explicit origins in production", () => {
    assert.throws(() => loadConfig({ NODE_ENV: "production" }));
    assert.equal(loadConfig({ NODE_ENV: "production", ALLOWED_ORIGINS: "https://x.test" }).secureCookies, true);
  });
});

describe("sessions", () => {
  it("issues an HttpOnly, SameSite, path-scoped cookie", async () => {
    const { openSession } = await start({ secureCookies: true });
    const session = await openSession();
    assert.equal(session.res.status, 201);
    for (const flag of ["HttpOnly", "SameSite=Strict", "Secure", `Path=${API_PREFIX}/sessions/${session.sessionId}`]) {
      assert.ok(session.setCookie.includes(flag), flag);
    }
  });

  it("rejects unknown origins and requests without the client header", async () => {
    const { base, headers } = await start();
    const url = `${base}${API_PREFIX}/sessions`;
    const foreign = await fetch(url, { method: "POST", headers: { ...headers, Origin: "https://evil.test" }, body: "{}" });
    assert.equal(foreign.status, 403);
    assert.equal(foreign.headers.get("access-control-allow-origin"), null);
    const bare = await fetch(url, { method: "POST", headers: { Origin: ORIGIN }, body: "{}" });
    assert.equal(bare.status, 400);
  });

  it("does not let one session use another's cookie", async () => {
    const api = await start();
    const a = await api.openSession();
    const b = await api.openSession();
    const res = await api.post({ sessionId: a.sessionId, cookie: b.cookie }, message({ intentId: "services" }));
    assert.equal(res.status, 401);
    const stolen = `zda_${a.sessionId}=${b.cookie.split("=")[1]}`;
    assert.equal((await api.post({ sessionId: a.sessionId, cookie: stolen }, message({ intentId: "services" }))).status, 401);
  });

  it("expires after 30 idle minutes and after 24 hours regardless of activity", async () => {
    const api = await start();
    const idle = await api.openSession();
    api.clock.now += 30 * 60_000;
    assert.equal((await api.post(idle, message({ intentId: "services" }))).status, 401);

    const busy = await api.openSession();
    for (let minutes = 0; minutes < 24 * 60 - 20; minutes += 20) {
      api.clock.now += 20 * 60_000;
      assert.equal((await api.post(busy, message({ intentId: "services" }))).status, 200);
    }
    api.clock.now += 20 * 60_000;
    assert.equal((await api.post(busy, message({ intentId: "services" }))).status, 401);
  });

  it("limits session creation per client and says when to retry", async () => {
    const api = await start({ sessionsPerMinutePerIp: 2 });
    await api.openSession();
    await api.openSession();
    const res = await fetch(`${api.base}${API_PREFIX}/sessions`, { method: "POST", headers: api.headers, body: "{}" });
    assert.equal(res.status, 429);
    assert.equal(res.headers.get("retry-after"), "60");
  });
});

describe("messages", () => {
  it("answers every intent using only allowlisted destinations", async () => {
    const api = await start();
    const session = await api.openSession();
    for (const intentId of INTENT_IDS) {
      const res = await api.post(session, message({ intentId }));
      assert.equal(res.status, 200, intentId);
      const { reply, outcome } = await final(res);
      assert.equal(outcome, "fixed");
      assert.ok(reply.paragraphs.length > 0);
      for (const action of reply.actions) assert.ok(Object.hasOwn(ROUTES, action.routeId));
    }
  });

  it("never echoes visitor text back", async () => {
    const api = await start();
    const session = await api.openSession();
    const res = await api.post(session, message({ text: "<script>SECRET-123</script>" }));
    assert.equal(res.status, 200);
    assert.ok(!(await res.text()).includes("SECRET-123"));
  });

  it("replays duplicates and rejects a reused ID with different content", async () => {
    const api = await start();
    const session = await api.openSession();
    const first = message({ text: "tell me something" });
    const a = await final(await api.post(session, first));
    const b = await final(await api.post(session, first));
    assert.deepEqual([a.messageId, a.requestId, a.reply], [b.messageId, b.requestId, b.reply]);
    assert.equal((await api.post(session, { ...first, text: "changed" })).status, 409);
  });

  it("rejects invalid input", async () => {
    const api = await start();
    const session = await api.openSession();
    const invalid = [
      message({}),
      message({ text: "   " }),
      message({ text: "x".repeat(2001) }),
      message({ text: "hi", intentId: "services" }),
      message({ intentId: "toString" }),
      message({ text: "hi", queueId: "vip" }),
      { ...message({ text: "hi" }), clientMessageId: "1" },
      "not json",
      "[]",
    ];
    for (const body of invalid) assert.equal((await api.post(session, body)).status, 400, JSON.stringify(body).slice(0, 80));
    assert.equal((await api.post(session, message({ text: "x".repeat(20_000) }))).status, 413);
  });

  it("limits messages per session", async () => {
    const api = await start({ messagesPerMinutePerSession: 1 });
    const session = await api.openSession();
    assert.equal((await api.post(session, message({ intentId: "services" }))).status, 200);
    assert.equal((await api.post(session, message({ intentId: "services" }))).status, 429);
    api.clock.now += 60_000;
    assert.equal((await api.post(session, message({ intentId: "services" }))).status, 200);
  });
});
