/**
 * Groq through its OpenAI-compatible chat API. It has no citation feature, so the model is asked to tag
 * sentences with document numbers. The tags become citations and never reach the visitor, and an answer
 * without any is withheld like any other uncited answer. The tags are the model's own claim about where
 * it got something, which is weaker evidence than a provider-verified citation.
 */
import { SYSTEM_PROMPT, type AnswerModel, type ModelHandlers } from "./model.ts";

const URL_ = "https://api.groq.com/openai/v1/chat/completions";
const TRANSCRIBE_URL = "https://api.groq.com/openai/v1/audio/transcriptions";
/** Longest wait worth making a visitor sit through when the per-minute limit is hit. */
const MAX_RETRY_WAIT_S = 8;

export const CITING = `The documents are numbered. End every sentence that relies on a document with that document's number in square brackets, before the full stop, like this [1]. An answer without these numbers is discarded. Use no other brackets. Never name a certification or audit standard such as ISO or SOC, even if a document mentions one.`;

const MARKER = /\s*(?:\[\s*(\d+(?:\s*,\s*\d+)*)\s*\]|【\s*(\d+)[^】]{0,40}】)/g;
/** Trailing text that could still turn into a marker. */
const UNFINISHED = /\s*(?:(?:\[|【)[^\]】]{0,40})?$/;

/** Passes text through while turning citation tags, which may be split across chunks, into citations. */
export function createCitationFilter({ onText, onCitation }: Pick<ModelHandlers, "onText" | "onCitation">) {
  let pending = "";
  let text = "";
  const cited: number[] = [];

  function emit(part: string) {
    if (!part) return;
    text += part;
    onText(part);
  }

  return {
    push(chunk: string) {
      pending += chunk;
      let end = 0;
      for (const match of pending.matchAll(MARKER)) {
        emit(pending.slice(end, match.index));
        for (const number of (match[1] ?? match[2]).split(",")) {
          cited.push(Number(number) - 1);
          onCitation(Number(number) - 1);
        }
        end = match.index + match[0].length;
      }
      const rest = pending.slice(end);
      const keep = UNFINISHED.exec(rest)!.index;
      emit(rest.slice(0, keep));
      pending = rest.slice(keep);
    },
    finish() {
      emit(pending);
      pending = "";
      return { text, citedPassages: cited };
    },
  };
}

export interface GroqOptions {
  model: string;
  effort: "low" | "medium" | "high";
  apiKey: string;
  fetch?: typeof fetch;
}

export function createGroqModel({ model, effort, apiKey, fetch: send = fetch }: GroqOptions): AnswerModel {
  return async ({ question, history, passages }, handlers, signal) => {
    const documents = passages
      .map((passage, index) => `Document [${index + 1}]: ${passage.title}\n${passage.text}`)
      .join("\n\n");
    const request = () =>
      send(URL_, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          stream: true,
          stream_options: { include_usage: true },
          max_completion_tokens: 1500,
          // Reasoning settings only exist on the reasoning models.
          ...(model.startsWith("openai/gpt-oss") && { reasoning_effort: effort, include_reasoning: false }),
          messages: [
            { role: "system", content: `${SYSTEM_PROMPT}\n\n${CITING}` },
            ...history,
            { role: "user", content: `${documents}\n\nVisitor's message: ${question}` },
          ],
        }),
        signal,
      });

    let response = await request();
    const wait = Number(response.headers.get("retry-after"));
    if (response.status === 429 && wait > 0 && wait <= MAX_RETRY_WAIT_S) {
      await new Promise((resolve) => setTimeout(resolve, wait * 1000));
      response = await request();
    }
    if (!response.ok || !response.body) {
      // The response body can echo the question, so only the status is reported.
      throw Object.assign(new Error("The model request failed."), { name: "GroqError", status: response.status });
    }

    const filter = createCitationFilter(handlers);
    const usage = { inputTokens: 0, outputTokens: 0 };
    let finish = "";
    let buffer = "";
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += value;
      const lines = buffer.split("\n");
      buffer = lines.pop()!;
      for (const line of lines) {
        if (!line.startsWith("data: ") || line === "data: [DONE]") continue;
        const event = JSON.parse(line.slice(6));
        if (event.error) throw Object.assign(new Error("The model stream failed."), { name: "GroqError" });
        const choice = event.choices?.[0];
        if (choice?.delta?.content) filter.push(choice.delta.content);
        if (choice?.finish_reason) finish = choice.finish_reason;
        if (event.usage) {
          usage.inputTokens = event.usage.prompt_tokens;
          usage.outputTokens = event.usage.completion_tokens;
        }
      }
    }
    return { ...filter.finish(), complete: finish === "stop", usage };
  };
}

/** Turns one short recording into text. The audio is passed through and never stored here. */
export function createGroqTranscriber({ apiKey, fetch: send = fetch }: { apiKey: string; fetch?: typeof fetch }) {
  return async (audio: Buffer, type: string, signal: AbortSignal): Promise<string> => {
    const form = new FormData();
    form.set("file", new Blob([new Uint8Array(audio)], { type }), `speech.${type.split("/")[1]}`);
    form.set("model", "whisper-large-v3-turbo");
    form.set("language", "en");
    form.set("response_format", "verbose_json");

    const response = await send(TRANSCRIBE_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
      signal,
    });
    if (!response.ok) throw Object.assign(new Error("Transcription failed."), { name: "GroqError", status: response.status });
    const result = (await response.json()) as { text?: string; segments?: { text: string; no_speech_prob: number }[] };
    // Given silence or noise, the model tends to invent phrases such as "Thank you". Drop those parts.
    const spoken = result.segments?.filter((segment) => segment.no_speech_prob < 0.6).map((segment) => segment.text);
    return (spoken ? spoken.join("") : (result.text ?? "")).trim();
  };
}

export type Transcriber = ReturnType<typeof createGroqTranscriber>;
