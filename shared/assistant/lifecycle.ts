/** Contract for conversation controls: snapshot, end, stop, feedback and deletion (WF-05). */
import type { Outcome, Reply } from "./catalog.ts";

export const FEEDBACK_REASONS = {
  incorrect: "Incorrect",
  unclear: "Unclear",
  irrelevant: "Irrelevant",
  other: "Other",
} as const;

export type FeedbackReason = keyof typeof FEEDBACK_REASONS;
export type Rating = "up" | "down";
export const MAX_COMMENT = 1000;

export interface FeedbackRequest {
  rating: Rating;
  reason?: FeedbackReason;
  comment?: string;
  /** The visitor agreed that the team may read this question and answer. */
  includeExchange?: boolean;
}

export interface SnapshotMessage {
  clientMessageId: string;
  status: "generating" | "complete";
  final?: { messageId: string; reply: Reply; outcome: Outcome; rating?: Rating };
}

export interface SnapshotResponse {
  state: "active" | "ended";
  version: number;
  expiresAt: string;
  lastEventSeq: number;
  messages: SnapshotMessage[];
}

export interface StopResponse {
  state: "stopped" | "complete" | "not_found";
  lastEventSeq: number;
}

export interface EndResponse {
  state: "ended";
  version: number;
}

export interface DeletionStatus {
  status: "pending" | "completed" | "restricted" | "failed";
  completedAt?: string;
}

export interface DeletionResponse extends DeletionStatus {
  /** Opaque proof of the request. It grants nothing except reading this status. */
  receipt: string;
}
