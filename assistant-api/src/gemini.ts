/**
 * Google Gemini through the Interactions API. Sources are tagged in the text the same way as for Groq (see
 * groq.ts), so an answer without tags is withheld. Requests set `store: false`: Google keeps them by default.
 */
import { CITING, createCitationFilter } from "./groq.ts";
import { SYSTEM_PROMPT, type AnswerModel } from "./model.ts";

const URL_ = "https://generativelanguage.googleapis.com/v1beta/interactions";

export interface GeminiOptions {
  model: string;
  effort: "low" | "medium" | "high";
  apiKey: string;
  fetch?: typeof fetch;
}

const turn = (type: "user_input" | "model_output", text: string) => ({ type, content: [{ type: "text", text }] });

export function createGeminiModel({ model, effort, apiKey, fetch: send = fetch }: GeminiOptions): AnswerModel {
  return async ({ question, history, passages }, handlers, signal) => {
    const documents = passages
      .map((passage, index) => `Document [${index + 1}]: ${passage.title}\n${passage.text}`)
      .join("\n\n");
    const response = await send(URL_, {
      method: "POST",
      headers: { "x-goog-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        system_instruction: `${SYSTEM_PROMPT}\n\n${CITING}`,
        input: [
          ...history.map((item) => turn(item.role === "user" ? "user_input" : "model_output", item.content)),
          turn("user_input", `${documents}\n\nVisitor's message: ${question}`),
        ],
        // The limit includes the model's thinking, so it is well above the length of an answer.
        generation_config: { max_output_tokens: 4000, thinking_level: effort },
        store: false,
        stream: true,
      }),
      signal,
    });
    if (!response.ok || !response.body) {
      // The response body can echo the question, so only the status is reported.
      throw Object.assign(new Error("The model request failed."), { name: "GeminiError", status: response.status });
    }

    const filter = createCitationFilter(handlers);
    const usage = { inputTokens: 0, outputTokens: 0 };
    let status = "";
    let buffer = "";
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += value;
      const lines = buffer.split("\n");
      buffer = lines.pop()!;
      for (const line of lines) {
        if (!line.startsWith("data: ") || line.trim() === "data: [DONE]") continue;
        const event = JSON.parse(line.slice(6));
        if (event.event_type === "error") {
          throw Object.assign(new Error("The model stream failed."), { name: "GeminiError" });
        }
        // Only answer text: thinking arrives as other kinds of delta.
        if (event.event_type === "step.delta" && event.delta?.type === "text") filter.push(event.delta.text);
        if (event.event_type === "interaction.completed") {
          const { interaction } = event;
          status = interaction.status;
          usage.inputTokens = interaction.usage?.total_input_tokens ?? 0;
          // Thinking is billed as output.
          usage.outputTokens =
            (interaction.usage?.total_output_tokens ?? 0) + (interaction.usage?.total_thought_tokens ?? 0);
        }
      }
    }
    return { ...filter.finish(), complete: status === "completed", usage };
  };
}
