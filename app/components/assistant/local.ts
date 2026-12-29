/**
 * The assistant without a server: everything happens in the visitor's browser, so publishing the
 * website is all it takes. Buttons and common questions get approved copy; other questions are
 * answered with sentences quoted from the website's own pages. Nothing typed here is sent anywhere.
 *
 * Loaded on demand by api.ts, so pages don't download the knowledge base until it is needed.
 */
import { createRetriever, tokenize, type Knowledge } from "../../../assistant-api/src/retrieval";
import { breaksPolicy } from "../../../assistant-api/src/policy";
import { ABSTAIN_REPLY, intentReply, routedReply } from "../../../assistant-api/src/replies";
import site from "../../../assistant-api/knowledge/site.json";
import {
  CONFIG_VERSION,
  type ConfigResponse,
  type MessageRequest,
  type Outcome,
  type Reply,
} from "../../../shared/assistant/catalog";

const search = createRetriever(site as Knowledge);

export const config: ConfigResponse = {
  enabled: true,
  configVersion: CONFIG_VERSION,
  locale: "en-US",
  supportedLocales: ["en-US"],
  answersEnabled: false,
  voiceEnabled: true,
  consultationsEnabled: false,
  feedbackDetailsEnabled: false,
  supportEnabled: true,
  portalEnabled: false,
  rolloutPercent: 100,
};

/** Sales prompts on the pages say nothing as an answer. */
const CALL_TO_ACTION = /^(tell|share|contact|book|talk|let's|get|explore|start)\b|\bwe'll\b|\bquote\b/i;

/** Questions the site's pages can't answer well by quotation. */
const PRICE = /\b(how much|cost(s|ing)?|price(s|d)?|pricing|rates?|budget|quotation)\b/i;
const SERVICES = /\b(what|which|list)\b.{0,20}\bservices\b|\bservices\b.{0,20}\b(offer|provide)\b/i;

const PRICE_REPLY: Reply = {
  paragraphs: ["I can't give prices in this chat. Email our team with what you need, and they can help."],
  actions: [
    { label: "Email our team", routeId: "email" },
    { label: "View services", routeId: "services" },
  ],
};

/** Quoted text must be a whole sentence, with no figures or promises that nobody has checked. */
const quotable = (sentence: string) =>
  sentence.length >= 40 && sentence.length <= 300 && /[.!]$/.test(sentence) && !/\d/.test(sentence) && !CALL_TO_ACTION.test(sentence) &&
  !breaksPolicy(sentence);

function quote(question: string): { reply: Reply; outcome: Outcome } {
  const terms = [...new Set(tokenize(question))];
  const matches = (text: string) => {
    const words = new Set(tokenize(text));
    return terms.filter((term) => words.has(term)).length;
  };

  for (const passage of search(question)) {
    // The home page is mostly headlines and marketing figures.
    if (passage.sourceId === "home") continue;
    // Most of what was asked has to be on the page, or it is probably about something else.
    if (matches(`${passage.title} ${passage.text}`) * 3 < terms.length * 2) continue;

    const sentences = passage.text.split(/\n+|(?<=[.!?])\s+/).map((s) => s.trim()).filter(quotable);
    const best = sentences.findIndex((sentence) => matches(sentence) > 0);
    if (best < 0) continue;
    const excerpt = sentences.slice(best, best + 3);

    return {
      reply: { paragraphs: ["Here is what our website says:", ...excerpt], actions: [], sources: [passage.sourceId] },
      outcome: "fixed",
    };
  }
  return { reply: ABSTAIN_REPLY, outcome: "abstained" };
}

export function answer(message: MessageRequest): { reply: Reply; outcome: Outcome } {
  if ("intentId" in message) return { reply: intentReply(message.intentId), outcome: "fixed" };
  const routed = routedReply(message.text);
  if (!routed) {
    if (PRICE.test(message.text)) return { reply: PRICE_REPLY, outcome: "fixed" };
    if (SERVICES.test(message.text)) return { reply: intentReply("services"), outcome: "fixed" };
    return quote(message.text);
  }
  // There is no AI model here, so the assistant must not say it is one.
  const paragraphs = routed.paragraphs.map((p) => p.replace("an AI assistant", "an automated assistant"));
  return { reply: { ...routed, paragraphs }, outcome: "fixed" };
}
