import assert from "node:assert/strict";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";
import {
  EMPTY_CONSULTATION,
  NOTICE_VERSION,
  validateConsultation,
  type Consultation,
} from "../../shared/assistant/consultation.ts";
import { loadConfig } from "../src/config.ts";
import { createDelivery, MAX_ATTEMPTS, webhookSender } from "../src/delivery.ts";
import { createIntake } from "../src/intake.ts";
import { createStore, type Handoff } from "../src/store.ts";
import { final, listen, message, start } from "./helpers.ts";

const VALID: Consultation = {
  ...EMPTY_CONSULTATION,
  goal: "modernize",
  service: "AI & Automation",
  name: "Test Person",
  email: "test.person@example.test",
};
const body = (changes: Partial<Consultation> = {}) => ({ consultation: { ...VALID, ...changes }, noticeVersion: NOTICE_VERSION });

const directory = mkdtempSync(join(tmpdir(), "zoiko-intake-"));
const stores: ReturnType<typeof createStore>[] = [];
after(() => {
  for (const store of stores) store.close();
  rmSync(directory, { recursive: true, force: true });
});

function newStore(now?: () => number, path = ":memory:", key = randomBytes(32)) {
  const store = createStore(path, key, now);
  stores.push(store);
  return store;
}

const none = new Map<string, string>();

describe("validation", () => {
  it("accepts a minimal project and a minimal direct contact", () => {
    assert.deepEqual(validateConsultation(VALID), {});
    assert.deepEqual(validateConsultation({ ...EMPTY_CONSULTATION, kind: "contact", details: "Call me", name: "A", email: "a@b.co" }), {});
  });

  it("reports each problem against its field", () => {
    const errors = validateConsultation({
      ...EMPTY_CONSULTATION,
      email: "nope",
      preferredChannel: "phone",
      budgetMin: "200",
      budgetMax: "100",
      service: "Anything",
    });
    assert.deepEqual(Object.keys(errors).sort(), ["budgetMax", "email", "goal", "name", "phone", "service"]);
    assert.ok(validateConsultation({ ...VALID, phone: "020 7946 0000" }).phone, "needs a country code");
  });
});

describe("intake", () => {
  it("stores one request per key, and only what was reviewed", () => {
    const store = newStore();
    const submit = createIntake(store);
    const key = randomUUID();
    const first = submit(key, body({ details: "password: hunter2" }), none);
    assert.equal(first.status, 201);
    const again = submit(key, body({ details: "password: hunter2" }), none);
    assert.equal(again.status, 200);
    assert.ok(first.status === 201 && again.status === 200 && first.body.reference === again.body.reference);
    assert.equal(submit(key, body({ name: "Changed" }), none).status, 409);
    assert.equal(store.list().length, 1);

    const handoff = store.read(store.list()[0].reference)!;
    assert.equal(handoff.queue, "ai-automation");
    assert.deepEqual(Object.keys(handoff.consultation).sort(), [
      "details", "email", "goal", "kind", "name", "preferredChannel", "service",
    ]);
    assert.doesNotMatch(JSON.stringify(handoff), /hunter2/);
    assert.deepEqual(handoff.excerpts, [], "no chat content unless chosen");
  });

  it("rejects extra fields, wrong types, stale notices and unknown excerpts", () => {
    const submit = createIntake(newStore());
    const valid = body();
    assert.equal(submit(randomUUID(), { ...valid, queue: "vip" }, none).status, 400);
    assert.equal(submit(randomUUID(), { ...valid, consultation: { ...VALID, queueId: "vip" } }, none).status, 400);
    assert.equal(submit(randomUUID(), { ...valid, consultation: { ...VALID, name: 5 } }, none).status, 400);
    assert.equal(submit(randomUUID(), { ...valid, noticeVersion: "old" }, none).status, 409);
    const result = submit(randomUUID(), body({ excerptIds: ["not-mine"] }), none);
    assert.ok(result.status === 422 && result.fields.excerptIds);
  });

  it("survives a restart and keeps personal data unreadable on disk", () => {
    const path = join(directory, "intake.db");
    const key = randomBytes(32);
    createIntake(newStore(undefined, path, key))(randomUUID(), body(), none);
    stores.pop()!.close();

    const files = readdirSync(directory).map((name) => readFileSync(join(directory, name)).toString("latin1")).join("");
    assert.doesNotMatch(files, /Test Person|example\.test/);
    const reopened = newStore(undefined, path, key);
    assert.equal(reopened.read(reopened.list()[0].reference)!.consultation.name, "Test Person");
    assert.ok(reopened.remove(reopened.list()[0].reference));
    assert.equal(reopened.list().length, 0);
  });

  it("stays off in production without somewhere to deliver to", () => {
    const production = { NODE_ENV: "production", ALLOWED_ORIGINS: "https://x.test" };
    assert.equal(loadConfig(production).intake, null);
    assert.throws(() => loadConfig({ ...production, CRM_WEBHOOK_URL: "https://crm.test" }), /ENCRYPTION_KEY/);
    assert.throws(() => loadConfig({ ...production, CRM_WEBHOOK_URL: "http://crm.test" }), /https/);
  });
});

describe("delivery", () => {
  it("retries through an outage without losing or duplicating the request", async () => {
    let now = 1_000_000;
    const store = newStore(() => now);
    createIntake(store, () => now)(randomUUID(), body(), none);
    let up = false;
    const sent: string[] = [];
    const events: unknown[] = [];
    const deliver = createDelivery(store, async (_handoff: Handoff, id: string) => {
      if (!up) throw new Error("Webhook answered 500");
      sent.push(id);
    }, (e) => events.push(e.event), () => now);

    await deliver();
    await deliver(); // not due yet
    assert.equal(store.list()[0].attempts, 1);
    up = true;
    now += 10 * 60_000;
    await Promise.all([deliver(), deliver()]);
    assert.equal(sent.length, 1);
    assert.equal(store.list()[0].status, "delivered");
    assert.deepEqual(events, ["delivery_retry", "delivered"]);
  });

  it("raises an alert when it gives up, and keeps the request", async () => {
    let now = 1_000_000;
    const store = newStore(() => now);
    createIntake(store, () => now)(randomUUID(), body(), none);
    const events: Record<string, unknown>[] = [];
    const deliver = createDelivery(store, async () => Promise.reject(new Error("down")), (e) => events.push(e), () => now);
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      await deliver();
      now += 24 * 60 * 60_000;
    }
    assert.equal(store.list()[0].status, "failed");
    assert.equal(events.at(-1)!.event, "ALERT_delivery_failed");
    assert.equal(store.purge(now), 0, "undelivered requests are never purged");
    assert.equal(store.requeueFailed(), 1);
    assert.doesNotMatch(JSON.stringify(events), /Test Person|example\.test/);
  });

  it("signs the webhook and treats error responses as failures", async () => {
    let status = 200;
    let received: { signature?: string; key?: string; body: string } | undefined;
    const url = await listen(
      createServer(async (req, res) => {
        let text = "";
        for await (const chunk of req) text += chunk;
        received = { signature: req.headers["x-zoiko-signature"] as string, key: req.headers["idempotency-key"] as string, body: text };
        res.statusCode = status;
        res.end();
      }),
    );
    const send = webhookSender(url, "shared-secret");
    await send({ reference: "ZD-1" } as Handoff, "request-1");
    assert.equal(received!.key, "request-1");
    assert.equal(received!.signature, `sha256=${createHmac("sha256", "shared-secret").update(received!.body).digest("hex")}`);
    status = 500;
    await assert.rejects(send({ reference: "ZD-1" } as Handoff, "request-1"), /500/);
  });
});

describe("consultation endpoint", () => {
  async function api(overrides = {}) {
    const store = newStore();
    const server = await start(overrides, { intake: createIntake(store) });
    const session = await server.openSession();
    const submit = (payload: object, key: string = randomUUID(), as = session) =>
      fetch(`${server.base}/api/v1/public-assistant/sessions/${as.sessionId}/consultations`, {
        method: "POST",
        headers: { ...server.headers, Cookie: as.cookie, "Idempotency-Key": key },
        body: JSON.stringify(payload),
      });
    return { ...server, store, session, submit };
  }

  it("attaches only the excerpts chosen from the visitor's own session", async () => {
    const { post, session, submit, store, openSession } = await api();
    const chosen = message({ text: "We need a portal" });
    const other = message({ text: "Something private" });
    await final(await post(session, chosen));
    await final(await post(session, other));

    const stranger = await openSession();
    assert.equal((await submit(body({ excerptIds: [chosen.clientMessageId] }), randomUUID(), stranger)).status, 422);
    assert.equal((await submit(body({ excerptIds: [chosen.clientMessageId] }))).status, 201);
    assert.deepEqual(store.read(store.list()[0].reference)!.excerpts, ["We need a portal"]);
  });

  it("returns field errors, requires a key and a session, and limits submissions", async () => {
    const { submit, session, headers, base } = await api({ submissionsPerMinutePerIp: 2 });
    const invalid = await submit(body({ email: "x" }));
    assert.equal(invalid.status, 422);
    assert.ok(((await invalid.json()) as { fields: { email: string } }).fields.email);
    assert.equal((await submit(body(), "not-a-uuid")).status, 400);
    const noSession = await fetch(`${base}/api/v1/public-assistant/sessions/${session.sessionId}/consultations`, {
      method: "POST",
      headers: { ...headers, "Idempotency-Key": randomUUID() },
      body: "{}",
    });
    assert.equal(noSession.status, 401);
    assert.equal((await submit(body())).status, 201);
    assert.equal((await submit(body())).status, 429);
  });

  it("says it is unavailable when intake is off", async () => {
    const server = await start();
    const session = await server.openSession();
    const res = await server.post(session, body(), { resource: "consultations" });
    assert.equal(res.status, 503);
  });
});
