import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadConfig } from "../src/config.ts";
import { createCitationFilter, createGroqModel } from "../src/groq.ts";
import { breaksPolicy } from "../src/policy.ts";

function filter(chunks: string[]) {
  let shown = "";
  const cited: number[] = [];
  const f = createCitationFilter({ onText: (t) => (shown += t), onCitation: (i) => cited.push(i) });
  chunks.forEach(f.push);
  const result = f.finish();
  assert.equal(result.text, shown);
  return { shown, cited };
}

const sse = (events: object[]) =>
  new Response(events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join("") + "data: [DONE]\n\n");
const request = { question: "What?", history: [], passages: [] };
const handlers = { onText: () => {}, onCitation: () => {}, onRestart: () => {} };

describe("Groq adapter", () => {
  it("turns citation tags into citations, however they are split or styled", () => {
    assert.deepEqual(filter(["Backups are included ", "[", "1", "]", ". Help too [2, 3]."]), {
      shown: "Backups are included. Help too.",
      cited: [0, 1, 2],
    });
    assert.deepEqual(filter(["Monitoring【2†L1-", "L4】 runs."]), { shown: "Monitoring runs.", cited: [1] });
    assert.deepEqual(filter(["No tags here [sic] at all", " ["]), { shown: "No tags here [sic] at all [", cited: [] });
  });

  it("reads the stream, usage and finish reason", async () => {
    let sent = "";
    const model = createGroqModel({
      model: "openai/gpt-oss-120b",
      effort: "low",
      apiKey: "k",
      fetch: async (_url, init) => {
        sent = String(init!.body);
        return sse([
          { choices: [{ delta: { content: "Yes [1]." } }] },
          { choices: [{ delta: {}, finish_reason: "stop" }] },
          { choices: [], usage: { prompt_tokens: 5, completion_tokens: 2 } },
        ]);
      },
    });
    assert.deepEqual(await model(request, handlers, AbortSignal.timeout(1000)), {
      text: "Yes.",
      citedPassages: [0],
      complete: true,
      usage: { inputTokens: 5, outputTokens: 2 },
    });
    assert.match(sent, /"include_reasoning":false/);
  });

  it("reports a failed request by status only", async () => {
    const model = createGroqModel({
      model: "m",
      effort: "low",
      apiKey: "k",
      fetch: async () => new Response("echo of the question", { status: 401 }),
    });
    await assert.rejects(model(request, handlers, AbortSignal.timeout(1000)), { name: "GroqError", status: 401 });
  });

  it("cannot slip certification claims past the policy with look-alike characters", () => {
    for (const claim of ["ISO\u202f27001", "ISO\u00a027001", "SOC\u20112"]) assert.ok(breaksPolicy(`We are ${claim}.`), claim);
  });

  it("is chosen when its key is set", () => {
    assert.equal(loadConfig({ GROQ_API_KEY: "g", ANTHROPIC_API_KEY: "a" }).answers?.provider, "groq");
    assert.equal(loadConfig({ ANTHROPIC_API_KEY: "a" }).answers?.provider, "anthropic");
    assert.equal(loadConfig({}).answers, null);
  });
});
