import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import type { Answerer } from "../src/answer.ts";
import type { Passage } from "../src/knowledge.ts";
import type { AnswerModel, ModelRequest } from "../src/model.ts";
import { redact } from "../../shared/assistant/redact.ts";
import { events, final, message, start } from "./helpers.ts";

const PASSAGE: Passage = {
  sourceId: "managed-it",
  title: "Managed IT services",
  version: "test",
  text: "Managed IT covers monitoring, helpdesk, security and backups. Monitoring runs 24 hours.",
};

/** A model that says `text` and cites the first passage unless told not to. */
function fakeModel(text: string, { cite = true, complete = true } = {}) {
  const requests: ModelRequest[] = [];
  const model: AnswerModel = async (request, handlers) => {
    requests.push(request);
    if (cite) handlers.onCitation(0);
    for (const part of text.match(/[\s\S]{1,8}/g) ?? []) handlers.onText(part);
    return { text, citedPassages: cite ? [0] : [], complete, usage: { inputTokens: 1, outputTokens: 1 } };
  };
  return { answerer: { model, search: () => [PASSAGE, PASSAGE] } satisfies Answerer, requests };
}

async function ask(answerer: Answerer, text = "What does managed IT cover?") {
  const api = await start({}, { answerer });
  const session = await api.openSession();
  const stream = await events(await api.post(session, message({ text })));
  const last = stream.at(-1)!;
  assert.equal(last.type, "final");
  return { stream, last: last as Extract<(typeof stream)[number], { type: "final" }> };
}

const streamed = (stream: Awaited<ReturnType<typeof events>>) =>
  stream.flatMap((event) => (event.type === "delta" ? [event.text] : [])).join("");

describe("grounded answers", () => {
  it("streams in order and returns a cited answer with sources", async () => {
    const { answerer } = fakeModel("Managed IT covers monitoring and helpdesk. It also covers backups.");
    const { stream, last } = await ask(answerer);
    assert.equal(stream[0].type, "accepted");
    assert.deepEqual(stream.map((event) => event.sequence), stream.map((_, i) => i + 1));
    assert.match(streamed(stream), /monitoring and helpdesk\./);
    assert.equal(last.outcome, "answered");
    assert.deepEqual(last.reply.sources, ["managed-it"]);
  });

  for (const [name, text, options] of [
    ["has no citation", "We do everything.", { cite: false }],
    ["was cut short", "Managed IT covers", { complete: false }],
    ["says it has no answer", "NO_ANSWER", {}],
    ["quotes a price", "It costs $500 a month.", {}],
    ["promises a service level", "We guarantee a fast fix.", {}],
    ["invents a figure", "We serve 9000 clients.", {}],
    ["invents a link", "See https://example.test now.", {}],
    ["invents an email address", "Write to sales@example.test today.", {}],
  ] as const) {
    it(`abstains when the answer ${name}`, async () => {
      const { stream, last } = await ask(fakeModel(text, options).answerer);
      assert.equal(last.outcome, "abstained");
      assert.equal(last.reply.sources, undefined);
      // Nothing risky may have reached the screen while streaming.
      assert.doesNotMatch(streamed(stream), /\$|guarantee|9000|example\.test|NO_ANSWER|everything/);
    });
  }

  it("accepts a figure that the cited passage contains", async () => {
    const { last } = await ask(fakeModel("Monitoring runs 24 hours.").answerer);
    assert.equal(last.outcome, "answered");
  });

  it("does not call the model when nothing relevant is found", async () => {
    const { answerer, requests } = fakeModel("unused");
    const { last } = await ask({ ...answerer, search: () => [] });
    assert.equal(last.outcome, "abstained");
    assert.equal(requests.length, 0);
  });

  it("handles account, security and greeting messages without the model", async () => {
    for (const text of ["I forgot my password", "We think we were hacked", "hello!"]) {
      const { answerer, requests } = fakeModel("unused");
      const { last } = await ask(answerer, text);
      assert.equal(last.outcome, "fixed", text);
      assert.equal(requests.length, 0, text);
    }
  });

  it("redacts secrets and sends earlier turns with follow-ups", async () => {
    const { answerer, requests } = fakeModel("Managed IT covers monitoring.");
    const api = await start({}, { answerer });
    const session = await api.openSession();
    await final(await api.post(session, message({ text: "Our password: hunter2 and what is managed IT?" })));
    await final(await api.post(session, message({ text: "Tell me more" })));
    assert.ok(!JSON.stringify(requests).includes("hunter2"));
    assert.equal(requests[1].history.length, 2);
    assert.match(requests[1].history[0].content, /\[removed\]/);
  });

  it("removes keys, tokens and card numbers", () => {
    const dirty = "sk-ant-abc123def456ghi789 card 4111 1111 1111 1111 api_key=xyz";
    assert.doesNotMatch(redact(dirty), /abc123|4111|xyz/);
  });
});

describe("stopping and failures", () => {
  const slow: Answerer = {
    search: () => [PASSAGE, PASSAGE],
    model: async (_request, _handlers, signal) => {
      await sleep(5_000, undefined, { signal });
      return { text: "late", citedPassages: [], complete: true, usage: { inputTokens: 0, outputTokens: 0 } };
    },
  };

  it("cancels generation when the visitor disconnects, then allows a retry", async () => {
    const logged: unknown[] = [];
    const api = await start({}, { answerer: slow, log: (event) => logged.push(event.event) });
    const session = await api.openSession();
    const first = message({ text: "managed services" });
    const stop = new AbortController();
    const res = await api.post(session, first, { signal: stop.signal });
    await res.body!.getReader().read();

    const second = await api.post(session, message({ text: "another question" }));
    assert.equal(second.status, 409, "one answer at a time");
    stop.abort();
    await sleep(100);
    assert.deepEqual(logged, ["canceled"]);
    const again = new AbortController();
    assert.equal((await api.post(session, first, { signal: again.signal })).status, 200);
    again.abort();
  });

  it("reports a timeout or provider failure without leaking details", async () => {
    const broken: Answerer = { ...slow, model: async () => Promise.reject(new Error("provider key sk-secret rejected")) };
    for (const [answerer, overrides] of [[slow, { answerTimeoutMs: 20 }], [broken, {}]] as const) {
      const api = await start(overrides, { answerer });
      const session = await api.openSession();
      const res = await api.post(session, message({ text: "managed services" }));
      const text = await res.text();
      assert.match(text, /"type":"error".*"retryable":true/);
      assert.doesNotMatch(text, /sk-secret|provider/);
    }
  });

  it("limits typed questions per client, which quick actions don't use up", async () => {
    const api = await start({ questionsPerMinutePerIp: 1 }, { answerer: fakeModel("Managed IT covers backups.").answerer });
    const session = await api.openSession();
    await final(await api.post(session, message({ text: "backups?" })));
    assert.equal((await api.post(session, message({ text: "helpdesk?" }))).status, 429);
    await final(await api.post(session, message({ intentId: "services" })));
  });
});
