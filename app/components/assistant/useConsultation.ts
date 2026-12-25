"use client";

import { useCallback, useRef, useState } from "react";
import {
  EMPTY_CONSULTATION,
  NOTICE_VERSION,
  STEP_FIELDS,
  validateConsultation,
  type Consultation,
  type Field,
  type FieldErrors,
  type RequestKind,
  type SubmitResponse,
} from "../../../shared/assistant/consultation";
import { ApiError, submitConsultation } from "./api";
import { newId } from "./newId";

export const REVIEW_STEP = 3;
const CONTACT_STEP = 2;

export type Status =
  | { state: "editing"; message?: string }
  | { state: "sending" }
  /** We can't tell whether the server got it. Retrying with the same key is safe. */
  | { state: "unconfirmed" }
  | { state: "received"; receipt: SubmitResponse; sent: Consultation };

interface Session {
  ensureSession: () => Promise<string>;
  dropSession: () => void;
}

/** Fields that are defaults rather than something the visitor entered. */
const DEFAULTED: Field[] = ["kind", "currency", "preferredChannel"];

export function useConsultation({ ensureSession, dropSession }: Session) {
  const [draft, setDraft] = useState<Consultation>(EMPTY_CONSULTATION);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ state: "editing" });
  const [isOpen, setOpen] = useState(false);
  const attempt = useRef<{ key: string; body: string } | null>(null);
  const sending = useRef(false);

  const dirty =
    status.state !== "received" &&
    (Object.keys(draft) as Field[]).some(
      (field) => !DEFAULTED.includes(field) && String(draft[field]) !== String(EMPTY_CONSULTATION[field]),
    );

  const reset = useCallback(() => {
    setDraft(EMPTY_CONSULTATION);
    setStep(0);
    setErrors({});
    setStatus({ state: "editing" });
    setOpen(false);
    attempt.current = null;
  }, []);

  /** Opens the form, keeping anything already typed. */
  function start(kind: RequestKind) {
    if (status.state === "received") reset();
    setDraft((current) => ({ ...(status.state === "received" ? EMPTY_CONSULTATION : current), kind }));
    setStep(kind === "contact" ? CONTACT_STEP : 0);
    setErrors({});
    setOpen(true);
  }

  function update<F extends Field>(field: F, value: Consultation[F]) {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  /** The fields shown on a step. The short route puts the reason on the contact step. */
  const fieldsOn = (index: number): Field[] =>
    draft.kind === "contact" && index === CONTACT_STEP ? ["details", ...STEP_FIELDS[index]] : STEP_FIELDS[index];

  function errorsOn(index: number): FieldErrors {
    const all = validateConsultation(draft);
    return Object.fromEntries(fieldsOn(index).filter((field) => all[field]).map((field) => [field, all[field]]));
  }

  function goTo(index: number) {
    setStep(index);
    setErrors({});
    setStatus({ state: "editing" });
  }

  function next() {
    const found = errorsOn(step);
    setErrors(found);
    if (Object.keys(found).length === 0) goTo(step + 1);
  }

  function back() {
    if (step === 0 || (draft.kind === "contact" && step === CONTACT_STEP)) setOpen(false);
    else goTo(step - 1);
  }

  async function send() {
    if (sending.current) return;
    sending.current = true;
    setStatus({ state: "sending" });
    const body = { consultation: draft, noticeVersion: NOTICE_VERSION };
    const serialised = JSON.stringify(body);
    // The key only changes when the content does, so repeats can't create duplicates.
    if (attempt.current?.body !== serialised) attempt.current = { key: newId(), body: serialised };

    try {
      const post = async () => submitConsultation(await ensureSession(), attempt.current!.key, body);
      const receipt = await post().catch((error) => {
        if (!(error instanceof ApiError) || error.code !== "session_invalid") throw error;
        dropSession();
        return post();
      });
      setStatus({ state: "received", receipt, sent: draft });
      setDraft(EMPTY_CONSULTATION);
      attempt.current = null;
    } catch (error) {
      const failure = error instanceof ApiError ? error : new ApiError("unavailable");
      if (failure.fields) {
        setErrors(failure.fields);
        const invalid = STEP_FIELDS.findIndex((_, index) => fieldsOn(index).some((field) => failure.fields![field]));
        if (invalid >= 0) setStep(invalid);
        // Excerpts that vanished with an old session are cleared so they can be chosen again.
        if (failure.fields.excerptIds) setDraft((current) => ({ ...current, excerptIds: [] }));
        setStatus({ state: "editing" });
      } else if (failure.code === "rate_limited") {
        setStatus({ state: "editing", message: "Too many attempts. Please wait a minute and send again." });
      } else if (failure.code === "conflict") {
        setStatus({ state: "editing", message: "Our privacy notice was updated. Refresh the page and send again." });
      } else if (failure.rejected) {
        setStatus({ state: "editing", message: "We can’t accept requests right now. Please email our team instead." });
      } else {
        setStatus({ state: "unconfirmed" });
      }
    } finally {
      sending.current = false;
    }
  }

  return { draft, step, errors, status, isOpen, dirty, start, update, goTo, next, back, send, reset, close: () => setOpen(false) };
}

export type ConsultationFlow = ReturnType<typeof useConsultation>;
