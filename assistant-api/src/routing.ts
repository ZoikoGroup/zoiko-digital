/**
 * Decides which team queue receives a request. Queue names are placeholders until
 * Commercial confirms real owners. Budget and timeline never affect eligibility.
 */
import type { Consultation } from "../../shared/assistant/consultation.ts";

const QUEUES: Record<string, string> = {
  "Digital Products & Platforms": "digital-products",
  "AI & Automation": "ai-automation",
  "Cloud, Cybersecurity & Infrastructure": "cloud-infrastructure",
  "Brand, Creative & Growth": "brand-creative",
  "Compliance, Identity & Business Systems": "compliance-systems",
  "Managed Digital Operations": "managed-operations",
};

export function route({ service }: Consultation): { queue: string; reason: string } {
  return Object.hasOwn(QUEUES, service)
    ? { queue: QUEUES[service], reason: `visitor selected service "${service}"` }
    : { queue: "general-intake", reason: "no service selected" };
}
