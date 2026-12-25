import type { ServerConfig } from "./config.ts";
import { createGeminiModel } from "./gemini.ts";
import { createGroqModel } from "./groq.ts";
import { createAnthropicModel, type AnswerModel } from "./model.ts";

export function createModel(answers: NonNullable<ServerConfig["answers"]>): AnswerModel {
  if (answers.provider === "gemini") return createGeminiModel(answers);
  return answers.provider === "groq" ? createGroqModel(answers) : createAnthropicModel(answers);
}
