/**
 * Approved assistant content and the public API contract.
 * Shared by the website widget and the assistant API so there is one source of truth.
 * Keep this file free of imports and runtime dependencies.
 */

export const API_PREFIX = "/api/v1/public-assistant";
export const CONFIG_VERSION = "2026-12-25.2";
export const CLIENT_HEADER = "x-assistant-client";
export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_RECORDING_SECONDS = 60;
/** Room for a minute of speech in the formats browsers record. */
export const MAX_AUDIO_BYTES = 1_500_000;
export const AUDIO_TYPES = ["audio/webm", "audio/ogg", "audio/mp4", "audio/wav"] as const;
export const CONTACT_EMAIL = "hello@zoikodigital.com";

/** Server-owned allowlist. Only destinations that exist today belong here. */
export const ROUTES = {
  services: "/services-solutions",
  industries: "/industry-focused-digital-solutions-zoiko-web-services",
  support: "/help-support",
  trust: "/trust-center",
  privacy: "/privacy-policy",
  email: `mailto:${CONTACT_EMAIL}`,
} as const;

export type RouteId = keyof typeof ROUTES;

export const INTENT_IDS = [
  "project",
  "services",
  "proposal",
  "support",
  "specialist",
  "industries",
] as const;

export type IntentId = (typeof INTENT_IDS)[number];

export interface QuickAction {
  id: IntentId;
  title: string;
  shortTitle: string;
  description: string;
}

export const QUICK_ACTIONS: readonly QuickAction[] = [
  { id: "project", title: "Start a new project", shortTitle: "New project", description: "Turn your idea into reality" },
  { id: "services", title: "Explore our six services", shortTitle: "Explore services", description: "See how we can help" },
  { id: "proposal", title: "Request proposal RFP support", shortTitle: "RFP support", description: "Get the right information" },
  { id: "support", title: "Existing client support", shortTitle: "Client support", description: "Get help with ongoing work" },
  { id: "specialist", title: "Talk to a specialist", shortTitle: "Talk to a specialist", description: "Connect with our team" },
  { id: "industries", title: "Industries we serve", shortTitle: "Industries", description: "Find relevant experience" },
];

/** The sectors listed on the industries page. */
export const INDUSTRY_SECTORS = [
  "Telecommunications",
  "Financial Services & Fintech",
  "Healthcare & Life Sciences",
  "Government & Public Sector",
  "Retail & Consumer Brands",
  "Travel & Mobility",
  "Media & Entertainment",
  "SMEs & Enterprise SaaS",
  "Cybersecurity & Data Privacy",
] as const;

export const SERVICE_PILLARS: readonly string[] = [
  "Digital Products & Platforms",
  "AI & Automation",
  "Cloud, Cybersecurity & Infrastructure",
  "Brand, Creative & Growth",
  "Compliance, Identity & Business Systems",
  "Managed Digital Operations",
];

export interface ReplyAction {
  label: string;
  routeId: RouteId;
}

/**
 * Pages the assistant may answer from and cite. Adding a page here is the approval step:
 * only list content that is published and accurate. Legal, pricing, case-study and
 * trust/security pages are deliberately left out until their claims are verified.
 */
export const SOURCES = {
  overview: { title: "Zoiko Digital services", path: "/services-solutions" },
  home: { title: "Zoiko Digital home", path: "/" },
  about: { title: "About Zoiko Digital", path: "/about" },
  "web-development": { title: "Web application development", path: "/web-app-development" },
  "mobile-development": { title: "Mobile app development", path: "/mobile-app-development" },
  saas: { title: "SaaS development", path: "/saas-development" },
  "enterprise-saas": { title: "Enterprise SaaS", path: "/enterprise-saas" },
  ecommerce: { title: "E-commerce development", path: "/e-commerce-development" },
  "it-infrastructure": { title: "IT infrastructure", path: "/it-infrastructure" },
  "managed-it": { title: "Managed IT services", path: "/managed-it-services" },
  cloud: { title: "Cloud infrastructure", path: "/Infrastructure" },
  "compliance-technology": { title: "Compliance technology", path: "/compliance-technology" },
  "compliance-automation": { title: "Compliance automation", path: "/Compliance1" },
  branding: { title: "Branding and marketing", path: "/branding-and-marketing" },
  printing: { title: "Printing and signage", path: "/printing-signage" },
  professional: { title: "Professional services", path: "/professional-services" },
  industries: { title: "Industry solutions", path: "/industry-focused-digital-solutions-zoiko-web-services" },
  "financial-services": { title: "Financial services and fintech", path: "/financial-services-fintech" },
  healthcare: { title: "Healthcare and life sciences", path: "/healthcare-life-science" },
  government: { title: "Government and public sector", path: "/government-public-sector" },
  telecommunications: { title: "Telecommunications", path: "/telecommunication" },
  media: { title: "Media and entertainment", path: "/media-entertainment" },
  travel: { title: "Travel and mobility", path: "/travel-mobility" },
  partners: { title: "Partner ecosystem", path: "/partner-ecosystem-for-digital-growth-zoiko-web-services" },
  "global-presence": { title: "Global presence", path: "/global-presence" },
  "help-support": { title: "Help and support", path: "/help-support" },
} as const;

export type SourceId = keyof typeof SOURCES;

export interface Reply {
  paragraphs: string[];
  bullets?: string[];
  actions: ReplyAction[];
  /** Pages the answer was grounded in. Present only on generated answers. */
  sources?: SourceId[];
}

/** "fixed" is approved copy; "answered" is generated and cited; "abstained" means no reliable answer. */
export type Outcome = "fixed" | "answered" | "abstained";

export type MessageInput = { intentId: IntentId } | { text: string };

export type MessageRequest = MessageInput & {
  clientMessageId: string;
  locale: string;
  configVersion: string;
};

/** Server-sent events returned by the messages endpoint, in increasing `sequence` order. */
export type StreamEvent = { requestId: string; sequence: number } & (
  | { type: "accepted"; clientMessageId: string }
  /** Provisional text. The `final` event replaces it. */
  | { type: "delta"; text: string }
  | { type: "final"; messageId: string; reply: Reply; outcome: Outcome }
  | { type: "error"; code: ErrorCode; retryable: boolean }
);

export interface ConfigResponse {
  enabled: boolean;
  configVersion: string;
  locale: string;
  supportedLocales: string[];
  /** True when typed questions are answered by an AI model. */
  answersEnabled: boolean;
  /** Recordings can be turned into text. */
  voiceEnabled: boolean;
  /** True when the consultation form can accept requests. */
  consultationsEnabled: boolean;
  /** True when comments and answer reports can be stored for review. */
  feedbackDetailsEnabled: boolean;
  /** Public support triage is offered. */
  supportEnabled: boolean;
  /** Signed-in support (handoff and tickets) is available. */
  portalEnabled: boolean;
  /** Share of visitors who are shown the assistant, 0 to 100. */
  rolloutPercent: number;
}

export interface SessionResponse {
  sessionId: string;
  expiresAt: string;
}

export type ErrorCode =
  | "invalid_request"
  | "session_invalid"
  | "forbidden_origin"
  | "not_found"
  | "conflict"
  | "payload_too_large"
  | "rate_limited"
  | "unavailable";

export interface ErrorResponse {
  error: { code: ErrorCode; message: string };
}
