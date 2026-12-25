/**
 * Troubleshooting guides the Support team has approved. Only approved, in-date guides for the
 * visitor's problem are ever shown, and none for account or security matters.
 */
import { readFileSync } from "node:fs";
import type { Guide, ServiceId, Symptom } from "../../../shared/assistant/support.ts";

export interface GuideRecord extends Guide {
  services: (ServiceId | "any")[];
  symptoms: Symptom[];
  approved: boolean;
  /** The last day it may be shown without another review. */
  reviewBy: string;
}

export function loadGuides(path = new URL("../../knowledge/support-guides.json", import.meta.url)): GuideRecord[] {
  return JSON.parse(readFileSync(path, "utf8")) as GuideRecord[];
}

export function findGuides(records: GuideRecord[], serviceId: ServiceId, symptom: Symptom, now: number): Guide[] {
  if (symptom === "account" || symptom === "security") return [];
  const today = new Date(now).toISOString().slice(0, 10);
  return records
    .filter(
      (guide) =>
        guide.approved === true &&
        guide.reviewBy >= today &&
        guide.symptoms.includes(symptom) &&
        (guide.services.includes(serviceId) || guide.services.includes("any")),
    )
    .map(({ id, title, steps, reviewedOn, sourceUrl }) => ({ id, title, steps, reviewedOn, sourceUrl }));
}
