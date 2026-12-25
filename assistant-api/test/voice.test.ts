import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { API_PREFIX, MAX_AUDIO_BYTES, type ConfigResponse } from "../../shared/assistant/catalog.ts";
import type { AppOptions } from "../src/app.ts";
import { loadConfig } from "../src/config.ts";
import { createGroqTranscriber } from "../src/groq.ts";
import { start } from "./helpers.ts";

async function setup(transcribe: AppOptions["transcribe"]) {
  const logged: object[] = [];
  const server = await start({}, { transcribe, log: (event) => logged.push(event) });
  const session = await server.openSession();
  const record = (body: Uint8Array<ArrayBuffer>, headers: Record<string, string> = {}, cookie = session.cookie) =>
    fetch(`${server.base}${API_PREFIX}/sessions/${session.sessionId}/transcriptions`, {
      method: "POST",
      headers: {
        ...Object.fromEntries(Object.entries(server.headers).filter(([name]) => name.toLowerCase() !== "content-type")),
        "content-type": "audio/webm;codecs=opus",
        Cookie: cookie,
        ...headers,
      },
      body,
    });
  return { ...server, record, logged };
}

const audio = new Uint8Array(100);

describe("voice input", () => {
  it("returns the text without logging or keeping it", async () => {
    let seen = "";
    const api = await setup(async (_audio, type) => {
      seen = type;
      return "secret words";
    });
    const res = await api.record(audio);
    assert.deepEqual([res.status, await res.json(), seen], [200, { text: "secret words" }, "audio/webm"]);
    assert.doesNotMatch(JSON.stringify(api.logged), /secret/);
  });

  it("applies the same protections as other writes, and limits size and type", async () => {
    const api = await setup(async () => "x");
    assert.equal((await api.record(audio, { Origin: "https://evil.test" })).status, 403);
    assert.equal((await api.record(audio, {}, "")).status, 401);
    assert.equal((await api.record(audio, { "content-type": "application/octet-stream" })).status, 400);
    assert.equal((await api.record(new Uint8Array(0))).status, 400);
    assert.equal((await api.record(new Uint8Array(MAX_AUDIO_BYTES + 1))).status, 413);
  });

  it("is off without a transcriber, and fails without saying why", async () => {
    const off = await setup(undefined);
    assert.equal((await off.record(audio)).status, 503);
    const config = (await (await fetch(`${off.base}${API_PREFIX}/config`)).json()) as ConfigResponse;
    assert.equal(config.voiceEnabled, false);

    const broken = await setup(async () => {
      throw Object.assign(new Error("echo of audio"), { name: "GroqError", status: 429 });
    });
    const res = await broken.record(audio);
    assert.equal(res.status, 503);
    assert.doesNotMatch(await res.text(), /echo/);
  });

  it("drops text the model made up over silence, and needs Groq", async () => {
    const transcribe = createGroqTranscriber({
      apiKey: "k",
      fetch: async () =>
        Response.json({ text: "Hi there. Thank you.", segments: [{ text: " Hi there.", no_speech_prob: 0 }, { text: " Thank you.", no_speech_prob: 0.9 }] }),
    });
    assert.equal(await transcribe(Buffer.from("x"), "audio/webm", AbortSignal.timeout(1000)), "Hi there.");
    assert.equal(loadConfig({ GROQ_API_KEY: "g" }).voice, true);
    assert.equal(loadConfig({ GROQ_API_KEY: "g", ASSISTANT_VOICE: "false" }).voice, false);
    assert.equal(loadConfig({ ANTHROPIC_API_KEY: "a" }).voice, false);
  });
});
