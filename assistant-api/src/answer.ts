/** Retrieve, generate, then validate. Nothing is final until it has passed the checks. */
import { SOURCES, type Outcome, type Reply, type SourceId } from "../../shared/assistant/catalog.ts";
import type { Passage } from "./knowledge.ts";
import type { AnswerModel, ModelRequest, ModelResult } from "./model.ts";
import { breaksPolicy, hasUnsupportedNumbers } from "./policy.ts";
import { ABSTAIN_REPLY } from "./replies.ts";

export interface Answerer {
  model: AnswerModel;
  search: (query: string) => Passage[];
}

export interface Answer {
  reply: Reply;
  outcome: Outcome;
  usage?: ModelResult["usage"];
}

const toParagraphs = (text: string) =>
  text
    .replace(/\*\*|__|^#+\s*/gm, "")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

/**
 * Releases provisional text a sentence at a time, and only once the model has cited something.
 * The first sentence that needs full validation (policy match or a figure) stops the stream.
 */
function createGate(emit: (text: string) => void) {
  let buffer = "";
  let cited = false;
  let held = false;
  const release = () => {
    if (!cited || held) return;
    for (let match; (match = /^[\s\S]*?([.!?](?=\s)|\n)/.exec(buffer)); ) {
      const sentence = match[0];
      if (breaksPolicy(sentence) || /\d/.test(sentence)) {
        held = true;
        return;
      }
      emit(sentence.replace(/\*\*|__/g, ""));
      buffer = buffer.slice(sentence.length);
    }
  };
  return {
    push(text: string) {
      buffer += text;
      release();
    },
    cite() {
      cited = true;
      release();
    },
    reset() {
      buffer = "";
      cited = false;
    },
  };
}

export async function generateAnswer(
  answerer: Answerer,
  question: string,
  history: ModelRequest["history"],
  onDelta: (text: string) => void,
  signal: AbortSignal,
): Promise<Answer> {
  // Include the previous question so follow-ups like "tell me more" still find the right pages.
  const previous = history.findLast((turn) => turn.role === "user")?.content ?? "";
  let passages = answerer.search(question);
  if (passages.length < 2) passages = answerer.search(`${previous} ${question}`);
  if (passages.length === 0) return { reply: ABSTAIN_REPLY, outcome: "abstained" };

  const gate = createGate(onDelta);
  const result = await answerer.model(
    { question, history, passages },
    { onText: gate.push, onCitation: gate.cite, onRestart: gate.reset },
    signal,
  );

  const cited = [...new Set(result.citedPassages)].flatMap((index) => passages[index] ?? []);
  const text = result.text.trim();
  if (
    !result.complete ||
    !text ||
    cited.length === 0 ||
    breaksPolicy(text) ||
    hasUnsupportedNumbers(text, cited.map((passage) => passage.text))
  ) {
    return { reply: ABSTAIN_REPLY, outcome: "abstained", usage: result.usage };
  }

  const sources = [...new Set(cited.map((passage) => passage.sourceId))]
    .filter((id): id is SourceId => Object.hasOwn(SOURCES, id))
    .slice(0, 3);
  return { reply: { paragraphs: toParagraphs(text), actions: [], sources }, outcome: "answered", usage: result.usage };
}
