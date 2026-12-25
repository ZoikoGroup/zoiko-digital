"use client";

import { useCallback, useEffect, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { CONFIG_VERSION, type MessageInput } from "../../../shared/assistant/catalog";
import type { FeedbackRequest } from "../../../shared/assistant/lifecycle";
import {
  ApiError,
  createSession,
  deleteSession,
  endSession,
  fetchConfig,
  fetchSnapshot,
  sendFeedback,
  stopMessage,
  streamMessage,
} from "./api";
import { newId } from "./newId";
import { initialState, reducer, type Problem, type UserTurn } from "./state";

function toProblem(error: unknown): Problem {
  if (error instanceof ApiError && error.code === "rate_limited") {
    return { kind: "rate_limited", retryAt: Date.now() + Math.max(error.retryAfterSeconds, 1) * 1000 };
  }
  if (error instanceof ApiError && error.code === "session_invalid") return { kind: "expired" };
  return { kind: "unavailable" };
}

/** What a delete request actually achieved. Only "completed" is a confirmed deletion. */
export type Deletion =
  | { status: "completed"; receipt: string }
  /** Nothing was ever sent, or the server had already dropped the chat. */
  | { status: "nothing" }
  | { status: "expired" }
  | { status: "failed" };

function subscribeToNetwork(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

export function useConversation() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const sessionId = useRef<string | null>(null);
  /** The last ended session, kept only so it can still be deleted. */
  const endedId = useRef<string | null>(null);
  const inFlight = useRef<AbortController | null>(null);
  const inFlightMessage = useRef<string | null>(null);
  const online = useSyncExternalStore(subscribeToNetwork, () => navigator.onLine, () => true);
  const [feedbackDetailsEnabled, setFeedbackDetailsEnabled] = useState(false);
  const [answersEnabled, setAnswersEnabled] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [consultationsEnabled, setConsultationsEnabled] = useState(false);
  const [support, setSupport] = useState({ triage: false, portal: false });

  const checkAvailability = useCallback((signal?: AbortSignal) => {
    fetchConfig(signal).then(
      (config) => {
        setAnswersEnabled(config.answersEnabled);
        setVoiceEnabled(config.enabled && config.voiceEnabled);
        setConsultationsEnabled(config.enabled && config.consultationsEnabled);
        setSupport({ triage: config.enabled && config.supportEnabled, portal: config.enabled && config.portalEnabled });
        setFeedbackDetailsEnabled(config.feedbackDetailsEnabled);
        dispatch({ type: "problem", problem: config.enabled ? null : { kind: "unavailable" } });
      },
      () => {
        if (!signal?.aborted) dispatch({ type: "problem", problem: { kind: "unavailable" } });
      },
    );
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    checkAvailability(controller.signal);
    return () => {
      controller.abort();
      inFlight.current?.abort();
    };
  }, [checkAvailability]);

  // Lift the rate-limit notice once the wait is over.
  useEffect(() => {
    if (state.problem?.kind !== "rate_limited") return;
    const timer = setTimeout(
      () => dispatch({ type: "problem", problem: null }),
      Math.max(state.problem.retryAt - Date.now(), 0),
    );
    return () => clearTimeout(timer);
  }, [state.problem]);

  /** A session is only created once the visitor actually sends something. */
  const ensureSession = useCallback(async (signal?: AbortSignal) => {
    sessionId.current ??= (await createSession(signal)).sessionId;
    return sessionId.current;
  }, []);

  const dropSession = useCallback(() => {
    sessionId.current = null;
  }, []);

  const deliver = useCallback(async (id: string, input: MessageInput) => {
    const controller = new AbortController();
    inFlight.current = controller;
    inFlightMessage.current = id;
    let posted = false;
    try {
      const session = await ensureSession(controller.signal);
      posted = true;
      const { reply, outcome, messageId } = await streamMessage(
        session,
        { ...input, clientMessageId: id, locale: "en-US", configVersion: CONFIG_VERSION },
        (text) => dispatch({ type: "delta", id, text }),
        controller.signal,
      );
      dispatch({ type: "reply", id, reply, outcome, messageId, at: Date.now() });
    } catch (error) {
      if (controller.signal.aborted) return;
      const problem = toProblem(error);
      if (problem.kind === "expired") sessionId.current = null;
      // Only a clear "no" from the server, or never getting as far as sending, means it wasn't received.
      const unconfirmed = posted && !(error instanceof ApiError && error.rejected);
      dispatch({ type: "fail", id, problem, unconfirmed, at: Date.now() });
    } finally {
      if (inFlight.current === controller) inFlight.current = null;
    }
  }, [ensureSession]);

  const submit = useCallback(
    (input: MessageInput, label: string) => {
      if (inFlight.current) return;
      const id = newId();
      dispatch({ type: "submit", id, label, input, at: Date.now() });
      void deliver(id, input);
    },
    [deliver],
  );

  /** Re-sends with the same message ID, so the server can never record it twice. */
  const retry = useCallback(
    (turn: UserTurn) => {
      if (inFlight.current) return;
      dispatch({ type: "retry", id: turn.id });
      void deliver(turn.id, turn.input);
    },
    [deliver],
  );

  const abort = useCallback(() => {
    inFlight.current?.abort();
    inFlight.current = null;
  }, []);

  const cancel = useCallback(() => {
    const [session, message] = [sessionId.current, inFlightMessage.current];
    abort();
    // Closing the connection usually stops the server; this covers proxies that don't pass that on.
    if (session && message) void stopMessage(session, message).catch(() => {});
    dispatch({ type: "cancel", at: Date.now() });
  }, [abort]);

  /**
   * Ends the chat and clears it here. Returns false if the server couldn't be told,
   * in which case it drops the chat when the session times out.
   */
  const end = useCallback(async () => {
    abort();
    const id = sessionId.current;
    sessionId.current = null;
    endedId.current = id;
    dispatch({ type: "reset" });
    if (!id) return true;
    try {
      await endSession(id);
      return true;
    } catch (error) {
      return error instanceof ApiError && error.code === "session_invalid";
    }
  }, [abort]);

  /** Starts an independent conversation. The old one is ended, which does not delete anything submitted. */
  const reset = useCallback(() => {
    void end();
    endedId.current = null;
  }, [end]);

  /** Deletes the current or just-ended chat. Nothing is cleared until the server confirms. */
  const remove = useCallback(
    async (hadMessages: boolean): Promise<Deletion> => {
      abort();
      const id = sessionId.current ?? endedId.current;
      let result: Deletion;
      if (!id) result = { status: hadMessages ? "expired" : "nothing" };
      else {
        try {
          result = { status: "completed", receipt: (await deleteSession(id)).receipt };
        } catch (error) {
          if (!(error instanceof ApiError && error.code === "session_invalid")) return { status: "failed" };
          result = { status: "expired" };
        }
      }
      sessionId.current = endedId.current = null;
      dispatch({ type: "reset" });
      return result;
    },
    [abort],
  );

  /** Asks the server whether an unconfirmed message arrived, before anything is sent again. */
  const check = useCallback(async (turn: UserTurn) => {
    const id = sessionId.current;
    const note = (text: string, status?: UserTurn["status"]) => dispatch({ type: "note", id: turn.id, note: text, status });
    if (!id) return note("Your session expired. Retry to send it in a new one.", "failed");
    try {
      const found = (await fetchSnapshot(id)).messages.find((item) => item.clientMessageId === turn.id);
      // The server answered, so any "unavailable" notice is out of date.
      dispatch({ type: "problem", problem: null });
      if (!found) note("It didn't arrive. It's safe to retry.", "failed");
      else if (!found.final) note("It arrived and is still being answered. Check again shortly.");
      else {
        const { reply, outcome, messageId, rating } = found.final;
        const helpful = rating && rating === "up";
        dispatch({ type: "recover", id: turn.id, reply, outcome, messageId, helpful, at: Date.now() });
      }
    } catch (error) {
      if (error instanceof ApiError && error.code === "session_invalid") {
        sessionId.current = null;
        note("Your session expired. Retry to send it in a new one.", "failed");
      } else note("We still can't reach the assistant.");
    }
  }, []);

  /** Resolves false if the rating couldn't be saved. */
  const rate = useCallback(async (messageId: string, feedback: FeedbackRequest) => {
    if (!sessionId.current) return false;
    try {
      await sendFeedback(sessionId.current, messageId, feedback);
      dispatch({ type: "feedback", messageId, helpful: feedback.rating === "up" });
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    state,
    online,
    answersEnabled,
    voiceEnabled,
    consultationsEnabled,
    support,
    feedbackDetailsEnabled,
    ensureSession,
    dropSession,
    submit,
    retry,
    check,
    cancel,
    end,
    reset,
    remove,
    rate,
    checkAvailability,
  };
}
