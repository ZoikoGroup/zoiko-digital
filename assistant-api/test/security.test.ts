import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";
import { API_PREFIX, type ConfigResponse } from "../../shared/assistant/catalog.ts";
import { createDailyBudget } from "../src/budget.ts";
import { loadConfig } from "../src/config.ts";
import { fileControls, type Controls } from "../src/controls.ts";
import type { AnswerModel } from "../src/model.ts";
import { clientKey } from "../src/rateLimit.ts";
import { final, message, ORIGIN, start } from "./helpers.ts";

const passage = { sourceId: "managed-it" as const, title: "Managed IT", version: "test", text: "Managed IT covers backups." };
let modelCalls = 0;
const model: AnswerModel = async (_request, handlers) => {
  modelCalls += 1;
  handlers.onCitation(0);
  handlers.onText(passage.text);
  return { text: passage.text, citedPassages: [0], complete: true, usage: { inputTokens: 1, outputTokens: 1 } };
};
const answerer = { model, search: () => [passage] };
const DEFAULTS: Controls = { enabled: true, answers: true, consultations: true, support: true, portal: true, rolloutPercent: 100 };

describe("abuse limits", () => {
  it("treats one IPv6 network as one client", () => {
    assert.equal(clientKey("2001:db8:1:2:aaaa::1"), clientKey("2001:0db8:0001:0002:ffff:ffff:ffff:ffff"));
    assert.notEqual(clientKey("2001:db8:1:2::1"), clientKey("2001:db8:1:3::1"));
    assert.equal(clientKey("::ffff:203.0.113.7"), "203.0.113.7");
    assert.equal(clientKey("203.0.113.7"), "203.0.113.7");
    assert.equal(clientKey("::1"), "0:0:0:0::/64");
  });

  it("caps all requests from one client, but never the health check", async () => {
    const api = await start({ requestsPerMinutePerIp: 3 });
    const get = (path: string) => fetch(`${api.base}${path}`);
    for (let i = 0; i < 3; i++) assert.equal((await get(`${API_PREFIX}/config`)).status, 200);
    const limited = await get(`${API_PREFIX}/config`);
    assert.equal(limited.status, 429);
    assert.ok(Number(limited.headers.get("retry-after")) > 0);
    assert.equal((await get("/healthz")).status, 200);
  });

  it("ignores a forged client address unless behind a trusted proxy", async () => {
    const api = await start({ requestsPerMinutePerIp: 1 });
    const spoof = (ip: string) => fetch(`${api.base}${API_PREFIX}/config`, { headers: { "X-Forwarded-For": ip } });
    assert.equal((await spoof("198.51.100.1")).status, 200);
    assert.equal((await spoof("198.51.100.2")).status, 429);
  });

  it("stops calling the model when the day's budget is spent, and resets the next day", async () => {
    const api = await start({ dailyAnswerLimit: 1 }, { answerer });
    const session = await api.openSession();
    modelCalls = 0;
    assert.equal((await final(await api.post(session, message({ text: "backups one" })))).outcome, "answered");
    const second = await final(await api.post(session, message({ text: "backups two" })));
    assert.equal(second.outcome, "fixed");
    assert.match(second.reply.paragraphs[0], /can't answer typed questions at the moment/);
    assert.equal(modelCalls, 1);

    let now = Date.UTC(2026, 0, 1, 23, 59);
    const budget = createDailyBudget(1, () => now);
    assert.deepEqual([budget.take(), budget.take()], [true, false]);
    now += 2 * 60_000;
    assert.equal(budget.take(), true);
  });
});

describe("hostile input", () => {
  it("rejects bad bodies and paths without leaking anything", async () => {
    const api = await start();
    const session = await api.openSession();
    const bodies = ["not json", "null", "[]", '"text"', '{"__proto__":{"a":1}}', `{"text":"${"x".repeat(20_000)}"}`, "{".repeat(5_000)];
    for (const body of bodies) {
      for (const resource of ["messages", "end"]) {
        const res = await api.post(session, body, { resource });
        assert.ok(res.status < 500, `${resource} ${body.slice(0, 20)} gave ${res.status}`);
        assert.doesNotMatch(await res.text(), /at |Error:|node:|src/);
      }
    }
    for (const path of ["/../../etc/passwd", `${API_PREFIX}/sessions/..%2f..`, "/.env", `${API_PREFIX}/sessions/x/messages`]) {
      assert.equal((await fetch(`${api.base}${path}`, { method: "POST", headers: api.headers, body: "{}" })).status, 404);
    }
  });

  it("sends protective headers and never reflects a foreign origin", async () => {
    const api = await start();
    const res = await fetch(`${api.base}${API_PREFIX}/config`, { headers: { Origin: "https://evil.test" } });
    assert.equal(res.headers.get("access-control-allow-origin"), null);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.equal(res.headers.get("referrer-policy"), "no-referrer");
  });
});

describe("operator controls", () => {
  const directory = mkdtempSync(join(tmpdir(), "zoiko-controls-"));
  after(() => rmSync(directory, { recursive: true, force: true }));

  it("switches features off and on without a restart", async () => {
    const path = join(directory, "controls.json");
    let now = 0;
    const logged: Record<string, unknown>[] = [];
    const controls = fileControls(path, DEFAULTS, (event) => logged.push(event), () => now);
    const api = await start({}, { answerer, controls });
    const config = async () => (await (await fetch(`${api.base}${API_PREFIX}/config`)).json()) as ConfigResponse;
    const session = await api.openSession();
    assert.equal((await config()).enabled, true);

    writeFileSync(path, '{"enabled": false, "rolloutPercent": 10}');
    now += 6_000;
    assert.deepEqual([(await config()).enabled, (await config()).rolloutPercent], [false, 10]);
    assert.equal((await api.post(session, message({ intentId: "services" }))).status, 503);
    assert.equal((await api.post(session, {}, { resource: "end" })).status, 200, "visitors can still end a chat");

    writeFileSync(path, '{"enabled": "yes"}'); // A mistake must not silently re-enable anything.
    now += 6_000;
    assert.equal((await config()).enabled, false);
    assert.equal(logged.at(-1)!.event, "ALERT_controls_invalid");

    writeFileSync(path, '{"answers": false}');
    now += 6_000;
    assert.deepEqual([(await config()).enabled, (await config()).answersEnabled], [true, false]);
    rmSync(path);
    now += 6_000;
    assert.equal((await config()).answersEnabled, true);
  });

  it("serves metrics only with the token, and without visitor content", async () => {
    const api = await start({ metricsToken: "a-long-monitoring-token-for-tests" }, { answerer });
    const session = await api.openSession();
    await final(await api.post(session, message({ text: "my secret project about backups" })));
    const get = (token?: string) =>
      fetch(`${api.base}/metrics`, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined);
    assert.equal((await get()).status, 404);
    assert.equal((await get("wrong")).status, 404);
    const text = await (await get("a-long-monitoring-token-for-tests")).text();
    assert.match(text, /assistant_events_total\{event="answered"\} 1/);
    assert.match(text, /assistant_duration_seconds_count\{stage="final"\} 1/);
    assert.match(text, /assistant_answers_used_today 1/);
    assert.doesNotMatch(text, /secret project|backups/);

    const hidden = await start();
    assert.equal((await fetch(`${hidden.base}/metrics`)).status, 404);
  });

  it("refuses unsafe settings at startup", () => {
    const production = { NODE_ENV: "production", ALLOWED_ORIGINS: ORIGIN };
    assert.throws(() => loadConfig({ ...production, METRICS_TOKEN: "short" }), /METRICS_TOKEN/);
    assert.throws(() => loadConfig({ ASSISTANT_ROLLOUT_PERCENT: "150" }), /ROLLOUT/);
    assert.throws(() => loadConfig({ ASSISTANT_DAILY_ANSWER_LIMIT: "-1" }), /DAILY/);
  });
});
