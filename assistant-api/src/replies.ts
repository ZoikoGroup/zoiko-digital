/** Fixed, approved copy. Nothing here may promise availability or claim more than the site does. */
import {
  CONTACT_EMAIL,
  INDUSTRY_SECTORS,
  SERVICE_PILLARS,
  type IntentId,
  type Reply,
} from "../../shared/assistant/catalog.ts";

const EMAIL_TEAM = { label: "Email our team", routeId: "email" } as const;

const INTENT_REPLIES: Record<IntentId, Reply> = {
  project: {
    paragraphs: [
      "Good to hear you're planning a project.",
      `Email us at ${CONTACT_EMAIL} with your goal, rough timeline and anything already in place. Please leave out passwords and confidential data.`,
    ],
    actions: [EMAIL_TEAM, { label: "View services", routeId: "services" }],
  },
  services: {
    paragraphs: ["Our work is organized into six service pillars:"],
    bullets: [...SERVICE_PILLARS],
    actions: [{ label: "Explore services & solutions", routeId: "services" }],
  },
  proposal: {
    paragraphs: [
      "For an RFP, RFI or supplier due-diligence request, contact our team by email.",
      "Please don't paste confidential documents into this chat.",
    ],
    actions: [EMAIL_TEAM, { label: "Visit the Trust Center", routeId: "trust" }],
  },
  support: {
    paragraphs: [
      "Our Help & Support page is the best place to start.",
      `To reach the team, email ${CONTACT_EMAIL}.`,
      "I can't look up accounts or tickets in this chat, so please don't share passwords or customer records.",
    ],
    actions: [{ label: "Help & Support", routeId: "support" }, EMAIL_TEAM],
  },
  specialist: {
    paragraphs: [
      `You can reach our team at ${CONTACT_EMAIL}.`,
      "I can't check whether someone is available right now, and this chat doesn't send your messages to them.",
    ],
    actions: [EMAIL_TEAM],
  },
  industries: {
    paragraphs: ["Our industries page covers these sectors, with solutions for each:"],
    bullets: [...INDUSTRY_SECTORS],
    actions: [{ label: "View industries", routeId: "industries" }],
  },
};

/** Used when no AI model is configured. */
export const NO_MODEL_REPLY: Reply = {
  paragraphs: [
    "Thanks for your message. I can't answer typed questions yet.",
    "Choose one of the options, or email our team. This chat doesn't send your message to anyone.",
  ],
  actions: [EMAIL_TEAM, { label: "View services", routeId: "services" }],
};

export const BUDGET_REPLY: Reply = {
  paragraphs: [
    "Thanks for your message. I can't answer typed questions at the moment.",
    "Choose one of the options, or email our team. This chat doesn't send your message to anyone.",
  ],
  actions: [EMAIL_TEAM, { label: "View services", routeId: "services" }],
};

export const ABSTAIN_REPLY: Reply = {
  paragraphs: ["I couldn't find a reliable answer to that in our published website content. Our team can help."],
  actions: [EMAIL_TEAM, { label: "View services", routeId: "services" }],
};

const GREETING_REPLY: Reply = {
  paragraphs: ["Hello! Ask me about our services or the industries we work with, or choose one of the options."],
  actions: [],
};

const SECURITY_REPLY: Reply = {
  paragraphs: [
    `If you suspect a security problem or data exposure, email our team at ${CONTACT_EMAIL} with "Security" in the subject.`,
    "Please don't share passwords, keys or exploit details in this chat.",
  ],
  actions: [EMAIL_TEAM],
};

export const intentReply = (intentId: IntentId): Reply => INTENT_REPLIES[intentId];

/** Approved summary of the About page. The search ignores the company name, so these would find nothing. */
const COMPANY_REPLY: Reply = {
  paragraphs: [
    "Zoiko Digital is the digital transformation business of Zoiko Tech. We work with startups, governments, NGOs and companies.",
    "Our work is organized into six service pillars:",
  ],
  bullets: [...SERVICE_PILLARS],
  actions: [{ label: "Explore services & solutions", routeId: "services" }, EMAIL_TEAM],
};

/** Questions about the assistant itself. The website has nothing to search for these. */
const ASSISTANT_REPLY: Reply = {
  paragraphs: [
    "I'm the Zoiko Digital Assistant, an AI assistant on this website. I'm not a person.",
    "I can help you with:",
  ],
  bullets: [
    "Exploring our services and the industries we work with",
    "Starting a new project or an RFP",
    "Finding support if you're already a client",
    "Reaching our team",
  ],
  actions: [{ label: "Explore services & solutions", routeId: "services" }, EMAIL_TEAM],
};

/** The whole message asks what the assistant is or does, possibly after a greeting. */
const ASSISTANT =
  /^\s*((hi|hello|hey)\b[\s,!.]*)?(who\s+(are|r)\s+(you|u)|what\s+are\s+you|what('s|\s+is)\s+your\s+name|(are\s+you|is\s+this)\s+(a\s+|an\s+)?(real\s+)?(bot|chat\s?bot|robot|ai|human|person)|how\s+((can|will|do|would)\s+(you|u)|(you|u)\s+(can|will))\s+help(\s+(me|us))?|what\s+(all\s+)?(can|do)\s+(you|u)\s+(do|help(\s+(me|us))?(\s+with)?)(\s+for\s+(me|us))?|what\s+(you|u)\s+can\s+do(\s+for\s+(me|us))?|(can|could)\s+(you|u)\s+help(\s+(me|us))?)[\s?.!]*$/i;

/** The whole message asks who we are or what we mainly do. Anything more specific goes to the model. */
const COMPANY =
  /^\s*(who\s+(is|are)\s+zoiko(\s+digital)?|what\s+is\s+zoiko(\s+digital)?|what\s+does\s+(zoiko(\s+digital)?|your\s+company)\s+do|what\s+is\s+(the\s+)?((main|core)\s+){1,2}(of|business\s+of|focus\s+of)\s+(zoiko(\s+digital)?|your\s+company)|what\s+is\s+(zoiko(\s+digital)?('s|s)?|your)\s+(main|core)\s+(focus|business)|(please\s+)?tell\s+me\s+about\s+(zoiko(\s+digital)?|your\s+company|yourselves))[\s?.!]*$/i;

const SECURITY = [
  /\b(we|i|our|my)\b.{0,40}\b(hacked|breach(ed)?|compromised|data leak|phish(ed|ing)|ransomware)\b/i,
  /\b(some(one|body)|they)\b.{0,20}\b(stole|hacked|leaked|accessed)\b.{0,40}\b(our|my)\b/i,
  /\b(our|my)\b.{0,40}\b(was|were|is|are|has been|have been|got)\s+(stolen|exposed|leaked|hijacked|defaced)\b/i,
  /\b(attacker|hacker|intruder)s?\b.{0,40}\b(our|my)\b/i,
  // Someone reporting a weakness, ours or theirs.
  /\b(found|discovered|spotted|noticed|report(ing)?|disclos(e|ing))\b.{0,30}\b(vulnerabilit(y|ies)|security\s+(hole|flaw|issue|bug|problem|incident))/i,
];

/** How to get help. Answered here so a visitor is always given a route that reaches a person. */
const HELP =
  /\bhow\s+(do|can)\s+(i|we)\s+(get|contact|reach)\b.{0,15}\bsupport\b|\bhelp\s*cent(re|er)\b|^\s*help[\s?.!]*$|\bexisting\s+client\b.{0,30}\bhelp\b/i;

/** Asking for a person now. The chat can't know who is free or arrange anything. */
const AVAILABILITY = [
  /\b(is|are)\s+(some(one|body)|any(one|body)|your team|a (person|human|specialist|consultant))\b.{0,30}\b(available|free|online|there)\b/i,
  /\b(can|could|will|would)\s+(some(one|body)|any(one|body)|you|your team)\b.{0,20}\b(call|phone|ring)\s+(me|us)\b/i,
  /^\s*(please\s+)?(call|phone|ring)\s+me\b/i,
  /\b(speak|talk|chat)\s+(to|with)\s+(a\s+|an\s+)?(real\s+)?(person|human|some(one|body)|specialist|agent|consultant)\b/i,
];

/** Asking which sectors we cover. The site's full list is spread too thinly for retrieval to find reliably. */
const SECTOR_LIST = /\b(which|what|list)\b.{0,20}\b(industries|sectors)\b.{0,30}\b(serve|work|support|cover|focus|help|do)\b/i;

/**
 * Handles messages that must never depend on a model: security concerns, account problems, requests
 * for help or a person, what the assistant is, who we are, the list of sectors and plain greetings. Returns null otherwise.
 */
export function routedReply(text: string): Reply | null {
  if (SECURITY.some((pattern) => pattern.test(text))) return SECURITY_REPLY;
  if (/\b(my (password|account|invoice|ticket|bill)|reset .{0,15}password|can('|no)?t (log|sign) ?in)\b/i.test(text)) {
    return INTENT_REPLIES.support;
  }
  if (AVAILABILITY.some((pattern) => pattern.test(text))) return INTENT_REPLIES.specialist;
  if (HELP.test(text)) return INTENT_REPLIES.support;
  if (ASSISTANT.test(text)) return ASSISTANT_REPLY;
  if (COMPANY.test(text)) return COMPANY_REPLY;
  if (SECTOR_LIST.test(text)) return INTENT_REPLIES.industries;
  if (/^\s*(hi|hello|hey|thanks|thank you|good (morning|afternoon|evening))[\s!.]*$/i.test(text)) return GREETING_REPLY;
  return null;
}
