import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isSelected } from "../../app/components/assistant/rollout.ts";
import { initialState, reducer, type ConversationState, type UserTurn } from "../../app/components/assistant/state.ts";

const submit = (state: ConversationState, id: string) =>
  reducer(state, { type: "submit", id, label: id, input: { text: id }, at: 0 });
const reply = { paragraphs: ["ok"], actions: [] };
const statusOf = (state: ConversationState, id: string) =>
  (state.turns.find((turn) => turn.id === id) as UserTurn).status;

describe("conversation state", () => {
  it("allows only one request at a time", () => {
    const state = submit(submit(initialState, "a"), "b");
    assert.deepEqual(state.turns.map((turn) => turn.id), ["a"]);
  });

  it("ignores a reply that arrives after cancel or reset", () => {
    const canceled = reducer(submit(initialState, "a"), { type: "cancel", at: 1 });
    assert.equal(statusOf(canceled, "a"), "canceled");
    assert.equal(reducer(canceled, { type: "reply", id: "a", reply, at: 1 }), canceled);
    const reset = reducer(submit(initialState, "a"), { type: "reset" });
    assert.equal(reducer(reset, { type: "reply", id: "a", reply, at: 1 }), reset);
  });

  it("keeps a stopped partial answer marked incomplete and drops it on retry", () => {
    let state = reducer(submit(initialState, "a"), { type: "delta", id: "a", text: "Half an " });
    state = reducer(state, { type: "cancel", at: 1 });
    assert.equal(state.streaming, "");
    assert.ok(state.turns[1].role === "assistant" && state.turns[1].incomplete);
    state = reducer(state, { type: "retry", id: "a" });
    assert.deepEqual(state.turns.map((turn) => turn.id), ["a"]);
  });

  it("retries in place without duplicating the turn", () => {
    let state = reducer(submit(initialState, "a"), { type: "fail", id: "a", problem: { kind: "unavailable" }, at: 1 });
    state = reducer(submit(state, "b"), { type: "reply", id: "b", reply, at: 1 });
    state = reducer(state, { type: "retry", id: "a" });
    state = reducer(state, { type: "reply", id: "a", reply, at: 2 });
    assert.deepEqual(state.turns.map((turn) => turn.id), ["a", "a:reply", "b", "b:reply"]);
    assert.equal(statusOf(state, "a"), "sent");
    assert.equal(state.problem, null);
  });

  it("keeps a partial answer from a broken connection and replaces it once recovered", () => {
    let state = reducer(submit(initialState, "a"), { type: "delta", id: "a", text: "Half" });
    state = reducer(state, { type: "fail", id: "a", problem: { kind: "unavailable" }, unconfirmed: true, at: 1 });
    assert.equal(statusOf(state, "a"), "unconfirmed");
    assert.ok(state.turns[1].role === "assistant" && state.turns[1].incomplete);

    const recover = { type: "recover", id: "a", reply, at: 2, outcome: "answered", messageId: "m" } as const;
    state = reducer(state, recover);
    assert.deepEqual(state.turns.map((turn) => turn.id), ["a", "a:reply"]);
    assert.ok(state.turns[1].role === "assistant" && !state.turns[1].incomplete);
    assert.equal(reducer(state, recover), state, "a second check changes nothing");
    assert.equal(reducer(initialState, recover), initialState, "nothing reappears after a reset");
  });
});

describe("gradual release", () => {
  it("shows the assistant to the configured share, and always to a preview", () => {
    const shown = (percent: number) => Array.from({ length: 100 }, (_, bucket) => isSelected(percent, bucket)).filter(Boolean).length;
    assert.deepEqual([shown(0), shown(10), shown(100)], [0, 10, 100]);
    assert.ok(isSelected(0, 99, true));
  });
});
