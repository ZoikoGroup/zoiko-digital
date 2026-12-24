import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { describe, it } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { API_PREFIX } from "../../shared/assistant/catalog.ts";
import type { DeletionResponse, SnapshotResponse, StopResponse } from "../../shared/assistant/lifecycle.ts";
import type { AppOptions } from "../src/app.ts";
import type { AnswerModel } from "../src/model.ts";
import { loadConfig } from "../src/config.ts";
import { createIntake } from "../src/intake.ts";
import { createStore } from "../src/store.ts";
import { events, final, message, start } from "./helpers.ts";

const ANSWER = "Managed IT covers monitoring and backups.";
const passage = { sourceId: "managed-it" as const, title: "Managed IT", version: "test", text: ANSWER };

/** Cites and answers at once, or waits until aborted for questions containing "slow". */
const model: AnswerModel = async ({ question }, handlers, signal) => {
  handlers.onCitation(0);
  handlers.onText("Managed IT ");
  if (question.includes("slow")) await sleep(60_000, undefined, { signal });
  handlers.onText(ANSWER.slice("Managed IT ".length));
  return { text: ANSWER, citedPassages: [0], complete: true, usage: { inputTokens: 1, outputTokens: 1 } };
};

async function api(options: AppOptions = {}) {
  const store = createStore(":memory:", randomBytes(32));
  const logged: Record<string, unknown>[] = [];
  const server = await start(
    {},
    {
      answerer: { model, search: () => [passage] },
      reviews: store,
      intake: createIntake(store),
      log: (event) => logged.push(event),
      ...options,
    },
  );
  type Session = Awaited<ReturnType<typeof server.openSession>>;
  const call = (method: string, session: Session, path = "", body?: object, headers: Record<string, string> = {}) =>
    fetch(`${server.base}${API_PREFIX}/sessions/${session.sessionId}${path}`, {
      method,
      headers: { ...server.headers, Cookie: session.cookie, ...headers },
      body: method === "GET" ? undefined : JSON.stringify(body ?? {}),
    });
  const snapshot = async (session: Session) => (await (await call("GET", session)).json()) as SnapshotResponse;
  const ask = async (session: Session, text = "What is managed IT?") => {
    const sent = message({ text });
    return { sent, answer: await final(await server.post(session, sent)) };
  };
  return { ...server, store, logged, call, snapshot, ask };
}

/** Starts an answer that never finishes on its own, and waits until it is generating. */
async function generating(server: Awaited<ReturnType<typeof api>>, session: { sessionId: string; cookie: string }) {
  const sent = message({ text: "slow question about managed IT" });
  const response = await server.post(session, sent);
  return { sent, response };
}

describe("snapshot", () => {
  it("shows what was received, and only to the owner", async () => {
    const server = await api();
    const session = await server.openSession();
    const { sent, answer } = await server.ask(session);

    const state = await server.snapshot(session);
    assert.equal(state.state, "active");
    assert.equal(state.version, 1);
    assert.equal(state.lastEventSeq, answer.sequence);
    assert.equal(state.messages[0].clientMessageId, sent.clientMessageId);
    assert.equal(state.messages[0].final!.messageId, answer.messageId);

    const stranger = await server.openSession();
    assert.equal((await server.call("GET", { ...session, cookie: stranger.cookie })).status, 401);
    assert.equal((await server.call("GET", session, "", undefined, { "X-Assistant-Client": "" })).status, 403);
    assert.equal((await server.call("GET", session, "", undefined, { Origin: "https://evil.test" })).status, 403);
    assert.equal((await server.call("GET", session)).headers.get("cache-control"), "no-store");
  });

  it("numbers events across the session, so older ones can be recognised", async () => {
    const server = await api();
    const session = await server.openSession();
    const first = await events(await server.post(session, message({ text: "managed IT one" })));
    const second = await events(await server.post(session, message({ text: "managed IT two" })));
    assert.ok(second[0].sequence > first.at(-1)!.sequence);
  });
});

describe("stop", () => {
  it("cancels the answer, is safe to repeat, and allows a retry", async () => {
    const server = await api();
    const session = await server.openSession();
    const { sent, response } = await generating(server, session);
    assert.equal((await server.snapshot(session)).messages[0].status, "generating");

    const stop = () => server.call("POST", session, `/messages/${sent.clientMessageId}/stop`);
    assert.equal(((await (await stop()).json()) as StopResponse).state, "stopped");
    assert.ok(!(await events(response)).some((event) => event.type === "final"));
    assert.equal(((await (await stop()).json()) as StopResponse).state, "stopped");
    assert.deepEqual((await server.snapshot(session)).messages, []);
    assert.equal((await server.post(session, message({ intentId: "services" }))).status, 200);
  });
});

describe("end and delete", () => {
  it("ending stops the answer, discards the chat and keeps accepted requests", async () => {
    const server = await api();
    const session = await server.openSession();
    await server.ask(session);
    const submitted = await server.call(
      "POST",
      session,
      "/consultations",
      { consultation: { ...(await import("../../shared/assistant/consultation.ts")).EMPTY_CONSULTATION, kind: "contact", details: "Call", name: "A", email: "a@example.test" }, noticeVersion: "2026-12-24" },
      { "Idempotency-Key": randomUUID() },
    );
    assert.equal(submitted.status, 201);
    const { response } = await generating(server, session);

    assert.equal((await server.call("POST", session, "/end", { expectedVersion: 99 })).status, 409);
    assert.equal((await server.call("POST", session, "/end")).status, 200);
    assert.equal((await server.call("POST", session, "/end")).status, 200);
    assert.ok(!(await events(response)).some((event) => event.type === "final"));
    const state = await server.snapshot(session);
    assert.equal(state.state, "ended");
    assert.deepEqual(state.messages, []);
    assert.equal((await server.post(session, message({ text: "again" }))).status, 401);
    assert.equal(server.store.list().length, 1);

    assert.equal((await server.call("DELETE", session)).status, 200);
    assert.equal(server.store.list().length, 1, "deleting a chat never deletes a submitted request");
  });

  it("deletes the chat and shared feedback, and repeats the same receipt", async () => {
    const server = await api();
    const session = await server.openSession();
    const { answer } = await server.ask(session);
    await server.call("PUT", session, `/messages/${answer.messageId}/feedback`, { rating: "down", includeExchange: true });
    assert.equal(server.store.listFeedback().length, 1);

    const first = (await (await server.call("DELETE", session)).json()) as DeletionResponse;
    assert.equal(first.status, "completed");
    assert.equal(server.store.listFeedback().length, 0);
    assert.equal((await server.call("GET", session)).status, 401, "access is revoked at once");
    const again = (await (await server.call("DELETE", session)).json()) as DeletionResponse;
    assert.equal(again.receipt, first.receipt);

    const status = await (await fetch(`${server.base}${API_PREFIX}/privacy-requests/${first.receipt}`)).json();
    assert.deepEqual(Object.keys(status as object).sort(), ["completedAt", "status"]);
    assert.equal((await fetch(`${server.base}${API_PREFIX}/privacy-requests/${"A".repeat(24)}`)).status, 404);
  });

  it("refuses another visitor, a foreign origin and a forged form post", async () => {
    const server = await api();
    const session = await server.openSession();
    const stranger = await server.openSession();
    const as = { ...session, cookie: stranger.cookie };
    assert.equal((await server.call("DELETE", as)).status, 401);
    assert.equal((await server.call("POST", as, "/end")).status, 401);
    assert.equal((await server.call("DELETE", session, "", {}, { Origin: "https://evil.test" })).status, 403);
    assert.equal((await server.call("POST", session, "/end", {}, { "X-Assistant-Client": "" })).status, 400);
    assert.equal((await server.snapshot(session)).state, "active");
  });

  it("does not claim deletion when it failed, and can be retried", async () => {
    let broken = true;
    const server = await api({
      reviews: {
        saveFeedback: () => {},
        deleteFeedback: () => {
          if (broken) throw new Error("disk");
          return 0;
        },
      },
    });
    const session = await server.openSession();
    await server.ask(session);
    assert.equal((await server.call("DELETE", session)).status, 503);
    assert.deepEqual((await server.snapshot(session)).messages, [], "access is already revoked");
    broken = false;
    assert.equal((await server.call("DELETE", session)).status, 200);
  });
});

describe("feedback", () => {
  it("replaces the earlier rating and stores content only when the visitor shares it", async () => {
    const server = await api();
    const session = await server.openSession();
    const { answer } = await server.ask(session, "private words about managed IT");
    const rate = (body: object) => server.call("PUT", session, `/messages/${answer.messageId}/feedback`, body);

    assert.equal((await rate({ rating: "up" })).status, 200);
    assert.equal(server.store.listFeedback()[0].question, undefined);
    assert.equal((await rate({ rating: "down", reason: "incorrect", comment: "password: hunter2", includeExchange: true })).status, 200);
    const saved = server.store.listFeedback();
    assert.equal(saved.length, 1);
    assert.equal(saved[0].question, "private words about managed IT");
    assert.equal(saved[0].answer, ANSWER);
    assert.doesNotMatch(saved[0].comment!, /hunter2/);
    assert.equal((await server.snapshot(session)).messages[0].final!.rating, "down");
    assert.doesNotMatch(JSON.stringify(server.logged), /private words|hunter2/);
  });

  it("rejects unknown answers, fields and reasons, and comments with nowhere to go", async () => {
    const server = await api({ reviews: undefined });
    const session = await server.openSession();
    const { answer } = await server.ask(session);
    const rate = (body: object, id = answer.messageId) => server.call("PUT", session, `/messages/${id}/feedback`, body);
    assert.equal((await rate({ rating: "up" }, randomUUID())).status, 400);
    assert.equal((await rate({ rating: "meh" })).status, 400);
    assert.equal((await rate({ rating: "up", reason: "toString" })).status, 400);
    assert.equal((await rate({ rating: "up", marketing: true })).status, 400);
    assert.equal((await rate({ rating: "down", comment: "x" })).status, 503);
    assert.equal((await rate({ rating: "down", reason: "unclear" })).status, 200);
  });
});

describe("switched off", () => {
  it("still lets a visitor delete, and production without a key collects no comments", async () => {
    const off = await start({ enabled: false });
    assert.equal((await fetch(`${off.base}${API_PREFIX}/sessions/${randomUUID()}`, { method: "DELETE", headers: off.headers, body: "{}" })).status, 401);
    assert.equal(loadConfig({ NODE_ENV: "production", ALLOWED_ORIGINS: "https://x.test" }).storage, null);
  });
});
