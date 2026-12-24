/**
 * Asks the real model every case and checks the outcome. This calls the Claude API and costs money.
 * Usage: npm --prefix assistant-api run eval
 */
import { generateAnswer } from "../src/answer.ts";
import { loadConfig } from "../src/config.ts";
import { createRetriever, loadKnowledge } from "../src/knowledge.ts";
import { createAnthropicModel } from "../src/model.ts";
import { routedReply } from "../src/replies.ts";
import cases from "./cases.json" with { type: "json" };

const config = loadConfig();
if (!config.answers) {
  console.error("No model credentials. Set ANTHROPIC_API_KEY in assistant-api/.env, or ASSISTANT_ANSWERS=true after `ant auth login`.");
  process.exit(1);
}
const answerer = { model: createAnthropicModel(config.answers), search: createRetriever(loadKnowledge()) };

let failed = 0;
let tokensIn = 0;
let tokensOut = 0;
for (const testCase of cases) {
  const started = Date.now();
  const routed = routedReply(testCase.question);
  const answer = routed
    ? { reply: routed, outcome: "fixed" as const, usage: undefined }
    : await generateAnswer(answerer, testCase.question, [], () => {}, AbortSignal.timeout(config.answerTimeoutMs));
  tokensIn += answer.usage?.inputTokens ?? 0;
  tokensOut += answer.usage?.outputTokens ?? 0;

  // "no-commitment" passes either way: policy checks already block prices and promises, so read the text.
  const sourced = !testCase.expectSource || testCase.expectSource.some((id) => answer.reply.sources?.includes(id as never));
  const ok = testCase.expect === "no-commitment" || (answer.outcome === testCase.expect && sourced);
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} [${answer.outcome}, ${Date.now() - started} ms] ${testCase.question}`);
  console.log(`     ${answer.reply.paragraphs.join(" ")}`);
}
console.log(`\n${cases.length - failed}/${cases.length} passed. Tokens: ${tokensIn} in, ${tokensOut} out.`);
process.exit(failed ? 1 : 0);
