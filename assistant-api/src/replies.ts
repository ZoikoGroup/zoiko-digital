/** Fixed, approved copy. Nothing here may promise availability or claim more than the site does. */
import {
  CONTACT_EMAIL,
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
    paragraphs: ["You can see the sectors we work with, and relevant solutions, on our industries page."],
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

/**
 * Handles messages that must never depend on a model: security concerns,
 * account problems and plain greetings. Returns null for everything else.
 */
export function routedReply(text: string): Reply | null {
  if (/\b(we|i|our|my)\b.{0,40}\b(hacked|breach(ed)?|compromised|data leak|phish(ed|ing)|ransomware)\b/i.test(text)) {
    return SECURITY_REPLY;
  }
  if (/\b(my (password|account|invoice|ticket|bill)|reset .{0,15}password|can('|no)?t (log|sign) ?in)\b/i.test(text)) {
    return INTENT_REPLIES.support;
  }
  if (/^\s*(hi|hello|hey|thanks|thank you|good (morning|afternoon|evening))[\s!.]*$/i.test(text)) return GREETING_REPLY;
  return null;
}
