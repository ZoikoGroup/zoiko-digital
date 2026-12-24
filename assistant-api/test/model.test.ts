/** Runs the real SDK against a local stand-in, to check the request we send and how we read the stream. */
import assert from "node:assert/strict";
import { createServer, type IncomingMessage } from "node:http";
import { describe, it } from "node:test";
import Anthropic from "@anthropic-ai/sdk";
import { createAnthropicModel, SYSTEM_PROMPT } from "../src/model.ts";
import { listen } from "./helpers.ts";

const usage = { input_tokens: 10, output_tokens: 5 };
const EVENTS = [
  { type: "message_start", message: { id: "msg_1", type: "message", role: "assistant", model: "claude-opus-5-6", content: [], stop_reason: null, stop_sequence: null, usage } },
  { type: "content_block_start", index: 0, content_block: { type: "text", text: "", citations: [] } },
  { type: "content_block_delta", index: 0, delta: { type: "citations_delta", citation: { type: "char_location", cited_text: "Backups.", document_index: 0, document_title: "T", start_char_index: 0, end_char_index: 8 } } },
  { type: "content_block_delta", index: 0, delta: { type: "text_delta", text: "We cover backups." } },
  { type: "content_block_stop", index: 0 },
  { type: "message_delta", delta: { stop_reason: "end_turn", stop_sequence: null }, usage },
  { type: "message_stop" },
];

describe("model adapter", () => {
  it("sends passages as citable documents and reads the cited stream", async () => {
    interface SentBody {
      model: string;
      system: string;
      fallbacks: string;
      output_config: object;
      messages: { content: { citations?: object; text?: string }[] }[];
    }
    let request: { headers: IncomingMessage["headers"]; body: SentBody } | undefined;
    const url = await listen(
      createServer(async (req, res) => {
        let body = "";
        for await (const chunk of req) body += chunk;
        request = { headers: req.headers, body: JSON.parse(body) };
        res.setHeader("Content-Type", "text/event-stream");
        res.end(EVENTS.map((event) => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`).join(""));
      }),
    );
    const model = createAnthropicModel({ model: "claude-opus-5-6", effort: "low", client: new Anthropic({ apiKey: "test", baseURL: url }) });

    const seen: unknown[] = [];
    const result = await model(
      { question: "Backups?", history: [], passages: [{ sourceId: "managed-it", title: "T", version: "1", text: "Backups." }] },
      { onText: (text) => seen.push(text), onCitation: (index) => seen.push(index), onRestart: () => seen.push("restart") },
      AbortSignal.timeout(5_000),
    );

    assert.deepEqual(seen, [0, "We cover backups."]);
    assert.deepEqual(result, { text: "We cover backups.", citedPassages: [0], complete: true, usage: { inputTokens: 10, outputTokens: 5 } });
    const { body, headers } = request!;
    assert.equal(body.model, "claude-opus-5-6");
    assert.deepEqual(body.output_config, { effort: "low" });
    assert.equal(body.fallbacks, "default");
    assert.match(String(headers["anthropic-beta"]), /server-side-fallback-2026-07-01/);
    assert.equal(body.system, SYSTEM_PROMPT);
    assert.deepEqual(body.messages[0].content[0].citations, { enabled: true });
    assert.equal(body.messages[0].content.at(-1)!.text, "Backups?");
  });
});
