"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { ROUTES } from "../../../shared/assistant/catalog";
import { redact } from "../../../shared/assistant/redact";
import {
  IMPACTS,
  MAX_SUMMARY,
  SUPPORT_NOTICE_VERSION,
  SUPPORT_SERVICES,
  SYMPTOMS,
  type Guide,
  type Impact,
  type PublicStatus,
  type ServiceId,
  type SupportEvent,
  type Symptom,
} from "../../../shared/assistant/support";
import { createHandoff, fetchGuides, fetchStatus, sendSupportEvent } from "./api";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "./buttons";
import type { Excerpt } from "./ConsultationForm";
import { PORTAL_LOGIN_URL } from "./settings";

const CONTROL =
  "w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-[#0F1F3D] focus-visible:outline-2 focus-visible:outline-[#007C83] min-[601px]:text-sm";
const LINK = "font-semibold text-[#007C83] underline focus-visible:outline-2 focus-visible:outline-[#007C83]";
const NOTE = "rounded-lg border border-amber-300 bg-amber-50 p-3 text-[0.8125rem] leading-5 text-amber-950";

type Step = "triage" | "status" | "guidance" | "security" | "escalate" | "resolved";

const TITLES: Record<Step, string> = {
  triage: "What is happening?",
  status: "Public status",
  guidance: "Things to try",
  security: "Report a security concern",
  escalate: "Contact support",
  resolved: "Glad that's sorted",
};

const STATE_TEXT = { operational: "Operational", degraded: "Degraded performance", outage: "Outage", unknown: "Unknown" };

const when = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

interface Props {
  portalEnabled: boolean;
  messages: Excerpt[];
  ensureSession: () => Promise<string>;
  onClose: () => void;
  onNavigate: () => void;
}

export default function SupportTriage({ portalEnabled, messages, ensureSession, onClose, onNavigate }: Props) {
  const [step, setStep] = useState<Step>("triage");
  const [serviceId, setServiceId] = useState<ServiceId>("other");
  const [symptom, setSymptom] = useState<Symptom>("not_working");
  const [impactHint, setImpactHint] = useState<Impact>("unsure");
  const [description, setDescription] = useState("");
  const [excerptIds, setExcerptIds] = useState<string[]>([]);
  const [status, setStatus] = useState<PublicStatus | "loading" | "failed">("loading");
  const [guides, setGuides] = useState<Guide[] | "loading">("loading");
  const [signIn, setSignIn] = useState<"idle" | "working" | "failed">("idle");
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  /** Counting is best effort and never gets in the visitor's way. */
  function record(event: SupportEvent) {
    void ensureSession()
      .then((session) => sendSupportEvent(session, event))
      .catch(() => {});
  }

  function checkStatus() {
    setStep("status");
    setStatus("loading");
    fetchStatus(serviceId).then(setStatus, () => setStatus("failed"));
  }

  function escalate() {
    record("escalated");
    setStep("escalate");
  }

  function proceed() {
    if (symptom === "security") return setStep("security");
    setStep("guidance");
    setGuides("loading");
    // A failed lookup is the same as having no guide: offer a person instead.
    fetchGuides(serviceId, symptom).then(
      (result) => setGuides(result.guides),
      () => setGuides([]),
    );
  }

  async function secureSignIn() {
    setSignIn("working");
    try {
      await createHandoff(await ensureSession(), {
        serviceId,
        symptom,
        impactHint,
        symptomSummary: description.trim(),
        selectedExcerptIds: excerptIds,
        noticeVersion: SUPPORT_NOTICE_VERSION,
      });
      window.location.assign(PORTAL_LOGIN_URL);
    } catch {
      setSignIn("failed");
    }
  }

  const contacts = (
    <p className="flex flex-wrap gap-x-4 text-sm">
      <Link href={ROUTES.support} className={LINK} onClick={onNavigate}>
        Help Center
      </Link>
      <a href={ROUTES.email} className={LINK}>
        Email our team
      </a>
    </p>
  );

  const select = <T extends string>(id: string, label: string, options: Record<T, string>, value: T, onChange: (value: T) => void) => (
    <div>
      <label htmlFor={id} className="mb-1 block text-[0.8125rem] font-semibold">
        {label}
      </label>
      <select id={id} className={CONTROL} value={value} onChange={(event) => onChange(event.target.value as T)}>
        {Object.entries<string>(options).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <button
        type="button"
        onClick={() => (step === "triage" || step === "resolved" ? onClose() : setStep("triage"))}
        className={`${LINK} inline-flex min-h-8 items-center gap-1 text-[0.8125rem]`}
      >
        <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
        {step === "triage" || step === "resolved" ? "Back to conversation" : "Back"}
      </button>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[#007C83]">Existing-client support</p>
        <h3 ref={headingRef} tabIndex={-1} className="mt-1 text-lg font-bold leading-6 outline-none">
          {TITLES[step]}
        </h3>
      </div>

      {step === "triage" && (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            proceed();
          }}
        >
          {select("zoiko-support-service", "Service", SUPPORT_SERVICES, serviceId, setServiceId)}
          {select("zoiko-support-symptom", "What is wrong?", SYMPTOMS, symptom, setSymptom)}
          {select("zoiko-support-impact", "Is your work blocked?", IMPACTS, impactHint, setImpactHint)}
          {symptom !== "security" && (
            <div>
              <label htmlFor="zoiko-support-description" className="mb-1 block text-[0.8125rem] font-semibold">
                Short description (optional)
              </label>
              <p id="zoiko-support-description-hint" className="mb-1 text-xs text-slate-600">
                Don&apos;t include passwords, keys or personal data.
              </p>
              <textarea
                id="zoiko-support-description"
                aria-describedby="zoiko-support-description-hint"
                rows={3}
                maxLength={MAX_SUMMARY}
                className={CONTROL}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>
          )}
          <button type="button" className={`${SECONDARY_BUTTON} w-full`} onClick={checkStatus}>
            Check public status
          </button>
          <button type="submit" className={`${PRIMARY_BUTTON} w-full`}>
            Continue
          </button>
          <p className="text-center">
            <button type="button" className={`${LINK} min-h-8 text-[0.8125rem]`} onClick={symptom === "security" ? proceed : escalate}>
              Contact support instead
            </button>
          </p>
        </form>
      )}

      {step === "status" && (
        <>
          <div role="status" className="space-y-2 rounded-lg border border-slate-200 p-3 text-sm">
            <p className="font-semibold">{SUPPORT_SERVICES[serviceId]}</p>
            {status === "loading" && <p>Checking…</p>}
            {(status === "failed" || (status !== "loading" && status.freshness === "unavailable")) && (
              <p>Status unavailable. This doesn&apos;t mean everything is working.</p>
            )}
            {typeof status === "object" && status.freshness === "stale" && (
              <p>Status out of date (last update {when(status.observedAt!)}), so we can&apos;t say how things are now.</p>
            )}
            {typeof status === "object" && status.freshness === "current" && (
              <>
                <p>
                  Reported state: <strong>{STATE_TEXT[status.state]}</strong>
                </p>
                {status.incidents.length === 0 ? (
                  <p>No published incident found. You may still be affected.</p>
                ) : (
                  <ul className="list-disc space-y-1 ps-5">
                    {status.incidents.map((incident) => (
                      <li key={incident.id}>
                        {incident.url ? (
                          <a href={incident.url} className={LINK} target="_blank" rel="noreferrer">
                            {incident.title}
                          </a>
                        ) : (
                          incident.title
                        )}{" "}
                        <span className="text-xs text-slate-600">(updated {when(incident.updatedAt)})</span>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="text-xs text-slate-600">As of {when(status.observedAt!)}</p>
              </>
            )}
            {typeof status === "object" && status.sourceUrl && (
              <a href={status.sourceUrl} className={LINK} target="_blank" rel="noreferrer">
                Status page
              </a>
            )}
          </div>
          <button type="button" className={`${PRIMARY_BUTTON} w-full`} onClick={proceed}>
            Continue
          </button>
          <button type="button" className={`${SECONDARY_BUTTON} w-full`} onClick={escalate}>
            Contact support
          </button>
        </>
      )}

      {step === "guidance" && (
        <>
          {symptom === "account" ? (
            <p className="text-sm leading-6">
              For your security we can&apos;t check identity or change account or billing details in this chat. Use the
              sign-in and password recovery options of the service itself, or contact support.
            </p>
          ) : guides === "loading" ? (
            <p role="status" className="text-sm">
              Looking for approved guidance…
            </p>
          ) : guides.length === 0 ? (
            <p className="text-sm leading-6">We don&apos;t have an approved guide for this. Our support team can help.</p>
          ) : (
            guides.map((guide) => (
              <details
                key={guide.id}
                className="rounded-lg border border-slate-200 p-3 text-sm"
                onToggle={(event) => event.currentTarget.open && record("source_opened")}
              >
                <summary className="min-h-8 cursor-pointer font-semibold focus-visible:outline-2 focus-visible:outline-[#007C83]">
                  {guide.title}
                </summary>
                <ol className="mt-2 list-decimal space-y-1 ps-5">
                  {guide.steps.map((text) => (
                    <li key={text}>{text}</li>
                  ))}
                </ol>
                <p className="mt-2 text-xs text-slate-600">Last reviewed {guide.reviewedOn}</p>
                {guide.sourceUrl && (
                  <a href={guide.sourceUrl} className={LINK} target="_blank" rel="noreferrer">
                    Open guide
                  </a>
                )}
              </details>
            ))
          )}
          {Array.isArray(guides) && guides.length > 0 && symptom !== "account" && (
            <button
              type="button"
              className={`${SECONDARY_BUTTON} w-full`}
              onClick={() => {
                record("resolved");
                setStep("resolved");
              }}
            >
              Resolved
            </button>
          )}
          <button type="button" className={`${PRIMARY_BUTTON} w-full`} onClick={escalate}>
            Still need help
          </button>
          {contacts}
        </>
      )}

      {step === "security" && (
        <>
          <p className="text-sm leading-6">
            Please don&apos;t troubleshoot it here, and don&apos;t send passwords, keys, exploit details or affected data.
          </p>
          <p className="text-sm leading-6">
            Email our team with the subject “Security concern” and a way to reach you. We&apos;ll arrange a secure way to
            share the details.
          </p>
          <a href={`${ROUTES.email}?subject=Security%20concern`} className={`${PRIMARY_BUTTON} w-full`}>
            Email our team
          </a>
        </>
      )}

      {step === "escalate" &&
        (portalEnabled && symptom !== "account" && symptom !== "security" ? (
          <>
            <p className="text-sm leading-6">Sign in to access your support account. We will not ask for your password here.</p>
            {messages.length > 0 && (
              <fieldset>
                <legend className="text-[0.8125rem] font-semibold">Take messages from this chat with you (optional)</legend>
                {messages.map((message) => (
                  <label key={message.id} className="flex min-h-11 items-start gap-2 py-1 text-[0.8125rem]">
                    <input
                      type="checkbox"
                      className="mt-1 accent-[#007C83]"
                      checked={excerptIds.includes(message.id)}
                      disabled={!excerptIds.includes(message.id) && excerptIds.length >= 6}
                      onChange={(event) =>
                        setExcerptIds((ids) => (event.target.checked ? [...ids, message.id] : ids.filter((id) => id !== message.id)))
                      }
                    />
                    <span className="line-clamp-3 break-words">{redact(message.text)}</span>
                  </label>
                ))}
              </fieldset>
            )}
            <p className="text-xs leading-5 text-slate-600">
              We&apos;ll hold what you entered for 10 minutes and show it to you after sign-in. Nothing is submitted until
              you check it and send it.{" "}
              <Link href={ROUTES.privacy} className="underline" onClick={onNavigate}>
                Privacy notice
              </Link>
            </p>
            {signIn === "failed" && (
              <p role="alert" className={NOTE}>
                We couldn&apos;t start secure sign-in. Try again, or contact our team.
              </p>
            )}
            <button type="button" className={`${PRIMARY_BUTTON} w-full`} disabled={signIn === "working"} onClick={() => void secureSignIn()}>
              Continue to secure sign-in
            </button>
            <p className="text-[0.8125rem] font-semibold">Cannot sign in?</p>
            {contacts}
          </>
        ) : (
          <>
            <p className="text-sm leading-6">
              Tell our team which service is affected, what you see and when it started. Leave out passwords and keys.
              Nothing has been submitted from this chat.
            </p>
            {contacts}
          </>
        ))}

      {step === "resolved" && (
        <button type="button" className={`${PRIMARY_BUTTON} w-full`} onClick={onClose}>
          Return to conversation
        </button>
      )}
    </div>
  );
}
