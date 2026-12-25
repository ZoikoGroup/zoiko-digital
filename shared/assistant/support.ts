/** Existing-client support (WF-04): public triage, and the contract for the signed-in handoff. No imports. */
export const SUPPORT_NOTICE_VERSION = "2026-12-25";
export const MAX_SUMMARY = 2000;

export const SUPPORT_SERVICES = {
  web_app: "Web / app",
  cloud_it: "Cloud / IT",
  integration: "Integration",
  other: "Other / not sure",
} as const;

export const SYMPTOMS = {
  unavailable: "Service unavailable",
  not_working: "Something is not working",
  account: "Account access or billing",
  security: "Security concern",
} as const;

/** A hint for triage only. Support staff and entitlements decide the real priority. */
export const IMPACTS = {
  entire: "Entire service",
  some: "Some users",
  one: "One user",
  unsure: "Not sure",
} as const;

export type ServiceId = keyof typeof SUPPORT_SERVICES;
export type Symptom = keyof typeof SYMPTOMS;
export type Impact = keyof typeof IMPACTS;

export interface PublicIncident {
  id: string;
  title: string;
  updatedAt: string;
  url?: string;
}

export interface PublicStatus {
  serviceId: ServiceId;
  /** "current": the feed is fresh. "stale": old, so it says nothing about now. */
  freshness: "current" | "stale" | "unavailable";
  state: "operational" | "degraded" | "outage" | "unknown";
  incidents: PublicIncident[];
  observedAt?: string;
  sourceUrl?: string;
}

export interface Guide {
  id: string;
  title: string;
  steps: string[];
  reviewedOn: string;
  sourceUrl?: string;
}

export type SupportEvent = "resolved" | "escalated" | "source_opened";

export interface HandoffRequest {
  serviceId: ServiceId;
  symptom: Symptom;
  impactHint: Impact;
  symptomSummary: string;
  selectedExcerptIds: string[];
  noticeVersion: string;
}

export interface HandoffResponse {
  expiresAt: string;
}

export interface Organization {
  id: string;
  name: string;
}

export interface PortalUser {
  name: string;
  organizations: Organization[];
  /** Must be sent back with every change. */
  csrfToken: string;
}

export interface HandoffSummary {
  serviceId: ServiceId;
  symptom: Symptom;
  impactHint: Impact;
  summary: string;
  excerpts: string[];
  draftVersion: number;
}

export interface TicketRequest {
  organizationId: string;
  serviceId: ServiceId;
  impactHint: Impact;
  summary: string;
  includeExcerpts: boolean;
  /** 0 for a request typed in the portal without a handoff. */
  draftVersion: number;
}

export interface TicketReceipt {
  reference: string;
  /** Received and stored. It does not mean anyone has been assigned yet. */
  status: "received";
  receivedAt: string;
}
