import type { ServerConfig } from "./config.ts";
import { createGroqModel } from "./groq.ts";
import { createAnthropicModel, type AnswerModel } from "./model.ts";

export const createModel = (answers: NonNullable<ServerConfig["answers"]>): AnswerModel =>
  answers.provider === "groq" ? createGroqModel(answers) : createAnthropicModel(answers);
