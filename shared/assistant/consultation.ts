/**
 * The consultation request: its fields and validation rules, used by the widget to guide
 * the visitor and by the API to decide what it will accept. No imports, like the catalog.
 */
export const NOTICE_VERSION = "2026-12-24";

export const GOALS = {
  modernize: "Modernize a system",
  build: "Build a product",
  operate: "Ongoing support or operations",
  other: "Something else / not sure",
} as const;

export const SERVICES = [
  "Digital Products & Platforms",
  "AI & Automation",
  "Cloud, Cybersecurity & Infrastructure",
  "Brand, Creative & Growth",
  "Compliance, Identity & Business Systems",
  "Managed Digital Operations",
] as const;

export const INDUSTRIES = [
  "Financial services",
  "Healthcare and life sciences",
  "Government and public sector",
  "Telecommunications",
  "Media and entertainment",
  "Travel and mobility",
  "Retail and e-commerce",
  "Other",
] as const;

export const TIMELINES = ["Not decided", "As soon as possible", "1–3 months", "3–6 months", "6 months or more"] as const;
export const CURRENCIES = ["USD", "GBP", "EUR", "INR"] as const;
export const CHANNELS = ["email", "phone"] as const;

export const MAX_TEXT = 2000;
export const MAX_SHORT = 120;
export const MAX_EXCERPTS = 6;

/** "project" is the full brief; "contact" is the short route to a person. */
export type RequestKind = "project" | "contact";

export interface Consultation {
  kind: RequestKind;
  goal: keyof typeof GOALS | "";
  /** Goal details for a project, or the reason for contact. */
  details: string;
  service: string;
  industry: string;
  organization: string;
  country: string;
  context: string;
  timeline: string;
  budgetMin: string;
  budgetMax: string;
  currency: string;
  name: string;
  email: string;
  phone: string;
  preferredChannel: (typeof CHANNELS)[number];
  /** Client message IDs of the visitor's own messages to attach. Empty unless they choose some. */
  excerptIds: string[];
}

export const EMPTY_CONSULTATION: Consultation = {
  kind: "project",
  goal: "",
  details: "",
  service: "",
  industry: "",
  organization: "",
  country: "",
  context: "",
  timeline: "",
  budgetMin: "",
  budgetMax: "",
  currency: "USD",
  name: "",
  email: "",
  phone: "",
  preferredChannel: "email",
  excerptIds: [],
};

export interface SubmitRequest {
  consultation: Consultation;
  noticeVersion: string;
}

export interface SubmitResponse {
  reference: string;
  status: "received";
  receivedAt: string;
}

export type Field = keyof Consultation;
export type FieldErrors = Partial<Record<Field, string>>;

/** The fields belonging to each step, so the widget can validate as the visitor goes. */
export const STEP_FIELDS: Field[][] = [
  ["goal", "details", "service", "industry"],
  ["organization", "country", "context", "timeline", "budgetMin", "budgetMax", "currency"],
  ["name", "email", "phone", "preferredChannel", "excerptIds"],
];

const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;
/** International format, so staff know which country to call. */
const PHONE = /^\+[1-9][\d ()-]{6,18}\d$/;

export function validateConsultation(value: Consultation): FieldErrors {
  const errors: FieldErrors = {};
  const optionalChoice = (field: Field, options: readonly string[]) => {
    const chosen = value[field] as string;
    if (chosen && !options.includes(chosen)) errors[field] = "Choose one of the listed options.";
  };
  const maxLength = (field: Field, limit: number) => {
    if ((value[field] as string).length > limit) errors[field] = `Use ${limit} characters or fewer.`;
  };

  if (value.kind === "project") {
    if (!Object.hasOwn(GOALS, value.goal)) errors.goal = "Choose what you'd like to achieve.";
    else if (value.goal === "other" && !value.details.trim()) errors.details = "Tell us briefly what you have in mind.";
  } else if (!value.details.trim()) {
    errors.details = "Tell us briefly why you're getting in touch.";
  }
  maxLength("details", MAX_TEXT);
  maxLength("context", MAX_TEXT);
  for (const field of ["organization", "country", "name", "email"] as const) maxLength(field, MAX_SHORT);
  optionalChoice("service", SERVICES);
  optionalChoice("industry", INDUSTRIES);
  optionalChoice("timeline", TIMELINES);
  optionalChoice("currency", CURRENCIES);

  for (const field of ["budgetMin", "budgetMax"] as const) {
    if (value[field] && !/^\d{1,12}$/.test(value[field])) errors[field] = "Use whole numbers only, without symbols.";
  }
  if (!errors.budgetMin && !errors.budgetMax && value.budgetMin && value.budgetMax) {
    if (Number(value.budgetMin) > Number(value.budgetMax)) errors.budgetMax = "The maximum is lower than the minimum.";
  }

  if (!value.name.trim()) errors.name = "Enter your name.";
  if (!EMAIL.test(value.email.trim())) errors.email = "Enter a valid email address.";
  if (!CHANNELS.includes(value.preferredChannel)) errors.preferredChannel = "Choose email or phone.";
  if (value.phone.trim() && !PHONE.test(value.phone.trim())) {
    errors.phone = "Include the country code, for example +44 20 7946 0000.";
  } else if (value.preferredChannel === "phone" && !value.phone.trim()) {
    errors.phone = "Enter a phone number so we can call you.";
  }
  if (value.excerptIds.length > MAX_EXCERPTS) errors.excerptIds = `Choose up to ${MAX_EXCERPTS} messages.`;
  return errors;
}
