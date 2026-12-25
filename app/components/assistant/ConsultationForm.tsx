import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { ROUTES } from "../../../shared/assistant/catalog";
import {
  CHANNELS,
  CURRENCIES,
  GOALS,
  INDUSTRIES,
  MAX_EXCERPTS,
  MAX_SHORT,
  MAX_TEXT,
  SERVICES,
  TIMELINES,
  type Consultation,
  type Field,
} from "../../../shared/assistant/consultation";
import { redact } from "../../../shared/assistant/redact";
import { REVIEW_STEP, type ConsultationFlow } from "./useConsultation";

const PRIMARY =
  "min-h-11 w-full rounded-lg bg-[#2EF2DA] px-4 text-sm font-bold text-[#0F1F3D] hover:bg-[#25dcc6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007C83] disabled:opacity-60";
const SECONDARY =
  "min-h-11 w-full rounded-lg border border-slate-300 px-4 text-sm font-semibold hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007C83] disabled:opacity-60";
const LINK = "min-h-8 text-[0.8125rem] font-semibold text-[#007C83] underline focus-visible:outline-2 focus-visible:outline-[#007C83]";
const CONTROL =
  "w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-[#0F1F3D] focus-visible:outline-2 focus-visible:outline-[#007C83] aria-[invalid=true]:border-red-600 min-[601px]:text-sm";

const LABELS: Partial<Record<Field, string>> = {
  goal: "Goal",
  details: "Details",
  service: "Service",
  industry: "Industry",
  organization: "Organization",
  country: "Country or region",
  context: "Current situation",
  timeline: "Timeline",
  budgetMin: "Budget from",
  budgetMax: "Budget to",
  currency: "Currency",
  name: "Your name",
  email: "Email",
  phone: "Phone",
  preferredChannel: "Contact me by",
  excerptIds: "Chat messages",
};

const fieldId = (field: Field) => `zoiko-consultation-${field}`;

export interface Excerpt {
  id: string;
  text: string;
}

interface Props {
  flow: ConsultationFlow;
  /** The visitor's own typed messages, which they may choose to attach. */
  messages: Excerpt[];
  onNavigate: () => void;
}

export default function ConsultationForm({ flow, messages, onNavigate }: Props) {
  const { draft, step, errors, status } = flow;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const isContact = draft.kind === "contact";
  const invalid = (Object.keys(errors) as Field[]).filter((field) => errors[field]);
  const invalidKey = invalid.join();

  // Move focus to the new step, or to the error summary, so nothing changes unnoticed.
  useEffect(() => {
    headingRef.current?.focus();
  }, [step, status.state]);
  useEffect(() => {
    if (invalidKey) summaryRef.current?.focus();
  }, [invalidKey]);

  function control(field: Field, children: (props: Record<string, unknown>) => ReactNode, hint?: string, label = LABELS[field]) {
    const error = errors[field];
    const describedBy = [hint && `${fieldId(field)}-hint`, error && `${fieldId(field)}-error`].filter(Boolean).join(" ");
    return (
      <div>
        <label htmlFor={fieldId(field)} className="mb-1 block text-[0.8125rem] font-semibold">
          {label}
        </label>
        {hint && (
          <p id={`${fieldId(field)}-hint`} className="mb-1 text-xs text-slate-600">
            {hint}
          </p>
        )}
        {children({
          id: fieldId(field),
          "aria-invalid": Boolean(error),
          "aria-describedby": describedBy || undefined,
          className: CONTROL,
        })}
        {error && (
          <p id={`${fieldId(field)}-error`} className="mt-1 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}
      </div>
    );
  }

  const text = (field: "organization" | "country" | "name" | "email" | "phone", label: string, type = "text", autoComplete?: string, hint?: string) =>
    control(
      field,
      (props) => (
        <input
          {...props}
          type={type}
          autoComplete={autoComplete}
          maxLength={MAX_SHORT}
          value={draft[field]}
          onChange={(event) => flow.update(field, event.target.value)}
        />
      ),
      hint,
      label,
    );

  const area = (field: "details" | "context", label: string, hint: string) =>
    control(
      field,
      (props) => (
        <textarea
          {...props}
          rows={3}
          maxLength={MAX_TEXT}
          value={draft[field]}
          onChange={(event) => flow.update(field, event.target.value)}
        />
      ),
      hint,
      label,
    );

  const select = (field: "service" | "industry" | "timeline", options: readonly string[], label: string) =>
    control(
      field,
      (props) => (
        <select {...props} value={draft[field]} onChange={(event) => flow.update(field, event.target.value)}>
          <option value="">Not sure / prefer not to say</option>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ),
      undefined,
      label,
    );

  function heading(progress: string, title: string) {
    return (
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[#007C83]">{progress}</p>
        <h3 ref={headingRef} tabIndex={-1} className="mt-1 text-lg font-bold leading-6 outline-none">
          {title}
        </h3>
      </div>
    );
  }

  const privacy = (
    <Link href={ROUTES.privacy} className="underline" onClick={onNavigate}>
      Privacy notice
    </Link>
  );

  if (status.state === "received") {
    const { receipt, sent } = status;
    return (
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-5">
        <CircleCheck aria-hidden="true" className="size-10 text-[#0E9F9A]" />
        <h3 ref={headingRef} tabIndex={-1} className="text-lg font-bold outline-none">
          Your consultation request has been received.
        </h3>
        <p role="status" className="text-sm">
          Reference: <strong className="select-all">{receipt.reference}</strong>
        </p>
        <Summary consultation={sent} messages={messages} />
        <p className="text-sm text-slate-600">
          Keep the reference. To change or withdraw your request, email our team and quote it.
        </p>
        <button type="button" className={PRIMARY} onClick={flow.reset}>
          Return to conversation
        </button>
        <a href={ROUTES.email} className={`${SECONDARY} flex items-center justify-center`}>
          Contact us
        </a>
      </div>
    );
  }

  const sending = status.state === "sending";

  return (
    <form
      noValidate
      className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      onSubmit={(event) => {
        event.preventDefault();
        if (step === REVIEW_STEP) void flow.send();
        else flow.next();
      }}
    >
      <button type="button" onClick={flow.close} disabled={sending} className={`${LINK} inline-flex items-center gap-1`}>
        <ArrowLeft aria-hidden="true" className="rtl:rotate-180 size-4" /> Back to conversation
      </button>

      {step === 0 && heading("Project discovery • Step 1 of 3", "What would you like to achieve?")}
      {step === 1 && heading("Project discovery • Step 2 of 3", "A little context (all optional)")}
      {step === 2 && heading(isContact ? "Talk to our team" : "Project discovery • Step 3 of 3", "How can we reach you?")}
      {step === REVIEW_STEP && heading("Review and send", "Check your request")}

      {invalid.length > 0 && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-[0.8125rem] text-red-900">
          <p className="font-semibold">Please check:</p>
          <ul className="list-disc ps-5">
            {invalid.map((field) => (
              <li key={field}>
                <a
                  href={`#${fieldId(field)}`}
                  className="underline"
                  onClick={(event) => {
                    event.preventDefault();
                    document.getElementById(fieldId(field))?.focus();
                  }}
                >
                  {LABELS[field]}: {errors[field]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {step === 0 && (
        <>
          <fieldset aria-describedby={errors.goal ? `${fieldId("goal")}-error` : undefined}>
            <legend className="sr-only">Your goal</legend>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(GOALS).map(([value, label], index) => (
                <label
                  key={value}
                  className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-[0.8125rem] font-semibold has-checked:border-[#0E9F9A] has-checked:bg-teal-50 has-focus-visible:outline-2 has-focus-visible:outline-[#007C83]"
                >
                  <input
                    id={index === 0 ? fieldId("goal") : undefined}
                    type="radio"
                    name="goal"
                    className="accent-[#007C83]"
                    checked={draft.goal === value}
                    onChange={() => flow.update("goal", value as Consultation["goal"])}
                  />
                  {label}
                </label>
              ))}
            </div>
            {errors.goal && (
              <p id={`${fieldId("goal")}-error`} className="mt-1 text-xs font-semibold text-red-700">
                {errors.goal}
              </p>
            )}
          </fieldset>
          {area("details", "Tell us about your goal", "Optional. Please leave out passwords and confidential data.")}
          {select("service", SERVICES, "Service (optional)")}
          {select("industry", INDUSTRIES, "Industry (optional)")}
        </>
      )}

      {step === 1 && (
        <>
          {text("organization", "Organization", "text", "organization")}
          {text("country", "Country or region", "text", "country-name")}
          {area("context", "Current systems and desired outcomes", "Don't include credentials or production data.")}
          {select("timeline", TIMELINES, "Timeline")}
          <fieldset className="space-y-2">
            <legend className="text-[0.8125rem] font-semibold">Budget range</legend>
            <div className="grid grid-cols-[5.5rem_1fr_1fr] gap-2">
              {control("currency", (props) => (
                <select {...props} value={draft.currency} onChange={(event) => flow.update("currency", event.target.value)}>
                  {CURRENCIES.map((currency) => (
                    <option key={currency}>{currency}</option>
                  ))}
                </select>
              ))}
              {(["budgetMin", "budgetMax"] as const).map((field) => (
                <div key={field}>
                  {control(
                    field,
                    (props) => (
                      <input {...props} inputMode="numeric" value={draft[field]} onChange={(event) => flow.update(field, event.target.value.trim())} />
                    ),
                    undefined,
                    field === "budgetMin" ? "From" : "To",
                  )}
                </div>
              ))}
            </div>
          </fieldset>
        </>
      )}

      {step === 2 && (
        <>
          {isContact && area("details", "Why are you getting in touch?", "A sentence or two is enough.")}
          {text("name", "Your name", "text", "name")}
          {text("email", "Email", "email", "email")}
          {text("phone", "Phone (only needed for a call)", "tel", "tel", "Include the country code, for example +44.")}
          <fieldset>
            <legend className="mb-1 text-[0.8125rem] font-semibold">Contact me by</legend>
            <div className="flex gap-4">
              {CHANNELS.map((channel) => (
                <label key={channel} className="flex min-h-11 items-center gap-2 text-sm capitalize">
                  <input
                    type="radio"
                    name="preferredChannel"
                    className="accent-[#007C83]"
                    checked={draft.preferredChannel === channel}
                    onChange={() => flow.update("preferredChannel", channel)}
                  />
                  {channel}
                </label>
              ))}
            </div>
          </fieldset>
          {messages.length > 0 && (
            <fieldset id={fieldId("excerptIds")} tabIndex={-1}>
              <legend className="text-[0.8125rem] font-semibold">Attach messages from this chat (optional)</legend>
              <p className="mb-1 text-xs text-slate-600">Nothing from the chat is sent unless you tick it.</p>
              {messages.map((message) => {
                const chosen = draft.excerptIds.includes(message.id);
                return (
                  <label key={message.id} className="flex min-h-11 items-start gap-2 py-1 text-[0.8125rem]">
                    <input
                      type="checkbox"
                      className="mt-1 accent-[#007C83]"
                      checked={chosen}
                      disabled={!chosen && draft.excerptIds.length >= MAX_EXCERPTS}
                      onChange={() =>
                        flow.update(
                          "excerptIds",
                          chosen ? draft.excerptIds.filter((id) => id !== message.id) : [...draft.excerptIds, message.id],
                        )
                      }
                    />
                    <span className="line-clamp-3 break-words">{redact(message.text)}</span>
                  </label>
                );
              })}
            </fieldset>
          )}
          <p className="text-xs text-slate-600">{privacy}</p>
        </>
      )}

      {step === REVIEW_STEP && (
        <>
          <Summary
            consultation={draft}
            messages={messages}
            onEdit={sending ? undefined : (field) => flow.goTo(field === "details" && isContact ? 2 : stepOf(field))}
          />
          <p className="text-xs leading-5 text-slate-600">
            We&apos;ll use these details to respond to your request and share them with the Zoiko Digital team that handles
            it. {privacy}
          </p>
        </>
      )}

      {status.state === "editing" && status.message && (
        <p role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-[0.8125rem] text-amber-950">
          {status.message}
        </p>
      )}
      {status.state === "unconfirmed" && (
        <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-[0.8125rem] text-amber-950">
          <p className="font-semibold">We could not confirm receipt.</p>
          <p>Trying again is safe: it won&apos;t create a duplicate unless you change the request.</p>
          <p className="mt-1">
            You can also{" "}
            <a href={ROUTES.email} className="font-semibold underline">
              email our team
            </a>
            .
          </p>
        </div>
      )}

      <div className="space-y-2">
        <button type="submit" className={PRIMARY} disabled={sending}>
          {step !== REVIEW_STEP
            ? step === 2
              ? "Review request"
              : "Continue"
            : sending
              ? "Sending…"
              : status.state === "unconfirmed"
                ? "Check and retry"
                : "Send consultation request"}
        </button>
        <button type="button" className={SECONDARY} disabled={sending} onClick={flow.back}>
          Back
        </button>
        {!isContact && step < 2 && (
          <p className="text-center">
            <button type="button" className={LINK} onClick={() => flow.start("contact")}>
              Talk to our team instead
            </button>
          </p>
        )}
        {step === 0 && (
          <p className="text-center text-xs text-slate-600">
            Existing client with a problem?{" "}
            <Link href={ROUTES.support} className="underline" onClick={onNavigate}>
              Help &amp; Support
            </Link>
          </p>
        )}
      </div>
    </form>
  );
}

const stepOf = (field: Field) =>
  ["goal", "details", "service", "industry"].includes(field) ? 0 : ["name", "email", "phone", "preferredChannel", "excerptIds"].includes(field) ? 2 : 1;

/** Shows exactly what will be, or was, sent. Empty fields are not sent and not shown. */
function Summary({
  consultation,
  messages,
  onEdit,
}: {
  consultation: Consultation;
  messages: Excerpt[];
  onEdit?: (field: Field) => void;
}) {
  const hasBudget = consultation.budgetMin || consultation.budgetMax;
  const rows = (Object.keys(LABELS) as Field[]).flatMap((field) => {
    let value = String(consultation[field]).trim();
    if (field === "goal") value = consultation.kind === "project" && consultation.goal ? GOALS[consultation.goal] : "";
    if (field === "preferredChannel") value = value.charAt(0).toUpperCase() + value.slice(1);
    if (field === "details" || field === "context") value = redact(value);
    if (field === "currency" && !hasBudget) value = "";
    if (field === "excerptIds") {
      value = consultation.excerptIds
        .map((id) => messages.find((message) => message.id === id))
        .flatMap((message) => (message ? [`“${redact(message.text)}”`] : []))
        .join("\n");
    }
    return value ? [{ field, value }] : [];
  });

  return (
    <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200 text-sm">
      {rows.map(({ field, value }) => (
        // A definition list may only contain terms and descriptions, so the button sits in its own.
        <div key={field} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 px-3 py-2">
          <dt className="text-xs text-slate-500">{LABELS[field]}</dt>
          <dd dir="auto" className="col-start-1 whitespace-pre-wrap break-words">
            {value}
          </dd>
          {onEdit && (
            <dd className="col-start-2 row-span-2 row-start-1">
              <button type="button" className={LINK} onClick={() => onEdit(field)}>
                Edit<span className="sr-only"> {LABELS[field]}</span>
              </button>
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
