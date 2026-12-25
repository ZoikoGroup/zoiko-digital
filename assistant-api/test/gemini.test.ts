import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadConfig } from "../src/config.ts";
import { createGeminiModel } from "../src/gemini.ts";

const request = {
  question: "What do you offer?",
  history: [
    { role: "user" as const, content: "Hello" },
    { role: "assistant" as const, content: "Hi." },
  ],
  passages: [{ sourceId: "about" as const, title: "About", text: "We build websites.", version: "1" }],
};
const handlers = { onText: () => {}, onCitation: () => {}, onRestart: () => {} };

/** Replies with the given events, split mid-line as a network might. */
function stream(events: object[]) {
  const body = events.map((event) => `event: x\ndata: ${JSON.stringify(event)}\n\n`).join("") + "data: [DONE]\n\n";
  return new Response(
    new ReadableStream({
      start(controller) {
        for (let at = 0; at < body.length; at += 17) controller.enqueue(new TextEncoder().encode(body.slice(at, at + 17)));
        controller.close();
      },
    }),
  );
}

const delta = (value: object) => ({ event_type: "step.delta", delta: value });
const completed = (status: string) => ({
  event_type: "interaction.completed",
  interaction: { status, usage: { total_input_tokens: 10, total_output_tokens: 3, total_thought_tokens: 4 } },
});

describe("Gemini adapter", () => {
  const model = (reply: () => Response, seen: { body?: string } = {}) =>
    createGeminiModel({
      model: "gemini-4-hydrogen",
      effort: "low",
      apiKey: "k",
      fetch: async (_url, init) => {
        seen.body = String(init?.body);
        return reply();
      },
    });

  it("sends history, asks Google not to store it, and reads only the answer text", async () => {
    const seen: { body?: string } = {};
    const events = [delta({ type: "thought_signature", signature: "x" }), delta({ type: "text", text: "We build websites [1]." })];
    const result = await model(() => stream([...events, completed("completed")]), seen)(request, handlers, AbortSignal.timeout(1000));
    assert.equal(result.text, "We build websites.");
    assert.deepEqual(result.citedPassages, [0]);
    assert.equal(result.complete, true);
    assert.deepEqual(result.usage, { inputTokens: 10, outputTokens: 7 });
    const body = JSON.parse(seen.body!);
    assert.equal(body.store, false);
    assert.deepEqual(body.input.map((step: { type: string }) => step.type), ["user_input", "model_output", "user_input"]);
  });

  it("treats a cut-off answer as incomplete and reports failures by status only", async () => {
    const cut = await model(() => stream([completed("incomplete")]))(request, handlers, AbortSignal.timeout(1000));
    assert.equal(cut.complete, false);
    const refused = model(() => new Response("key echo", { status: 401 }));
    await assert.rejects(refused(request, handlers, AbortSignal.timeout(1000)), { name: "GeminiError", status: 401 });
    const broken = model(() => stream([{ event_type: "error", error: { message: "x" } }]));
    await assert.rejects(broken(request, handlers, AbortSignal.timeout(1000)), { name: "GeminiError" });
  });

  it("is used when its key is set, and leaves voice on the Groq key", () => {
    const both = loadConfig({ GEMINI_API_KEY: "g", GROQ_API_KEY: "q" });
    assert.equal(both.answers?.provider, "gemini");
    assert.equal(both.answers?.model, "gemini-4-hydrogen");
    assert.equal(both.voice, true);
    assert.equal(both.transcriptionKey, "q");
    assert.equal(loadConfig({ GEMINI_API_KEY: "g" }).voice, false);
  });
});
