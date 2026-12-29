import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, CircleCheck, LoaderCircle, TriangleAlert } from "lucide-react";
import { CONTACT_EMAIL, ROUTES } from "../../../shared/assistant/catalog";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "./buttons";
import { IN_BROWSER } from "./settings";
import type { Deletion } from "./useConversation";

/** A screen that replaces the conversation. Its heading takes focus, so it is announced. */
function Screen({ title, icon, children }: { title: string; icon?: ReactNode; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), [title]);
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 text-sm leading-6">
      {icon}
      <h3 ref={heading} tabIndex={-1} className="mb-2 text-lg font-bold outline-none">
        {title}
      </h3>
      {children}
    </div>
  );
}

const privacyMail = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Privacy request")}`;
const TEXT_LINK = "inline-flex min-h-11 items-center font-semibold text-[#007C83] underline";

export function PrivacyControls(props: {
  answersEnabled: boolean;
  canDelete: boolean;
  onBack: () => void;
  onDelete: () => void;
  onNavigate: () => void;
}) {
  return (
    <Screen title="Your conversation data">
      <button type="button" onClick={props.onBack} className={`${TEXT_LINK} gap-1`}>
        <ArrowLeft aria-hidden="true" className="rtl:rotate-180 size-4" /> Back to conversation
      </button>
      <ul className="list-disc space-y-1 ps-5 text-slate-700">
        {IN_BROWSER ? (
          <>
            <li>Your chat stays in this page. It isn’t sent to our servers or saved in this browser.</li>
            <li>If you use the microphone, your browser’s speech service turns your voice into text.</li>
            <li>This assistant doesn’t use cookies.</li>
          </>
        ) : (
          <>
            <li>Your chat is held in our server’s memory and dropped after 30 minutes without activity. It isn’t saved in this browser.</li>
            {props.answersEnabled && <li>Typed questions are processed by a third-party AI service.</li>}
            <li>Consultation requests you send, and answers you share for review, are stored separately.</li>
            <li>This assistant doesn’t use analytics or advertising cookies. It uses one cookie to keep your session secure.</li>
          </>
        )}
      </ul>
      <div className="mt-4 flex flex-col gap-2">
        <Link href={ROUTES.privacy} className={SECONDARY_BUTTON} onClick={props.onNavigate}>
          Privacy notice
        </Link>
        <a href={privacyMail} className={SECONDARY_BUTTON}>
          Make a privacy request
        </a>
        <button type="button" className={SECONDARY_BUTTON} disabled={!props.canDelete} onClick={props.onDelete}>
          Delete this conversation
        </button>
      </div>
    </Screen>
  );
}

interface Leave {
  onStartNew: () => void;
  onLeave: () => void;
}

function NextSteps({ onStartNew, onLeave }: Leave) {
  return (
    <div className="mt-4 flex flex-col gap-2">
      <button type="button" className={PRIMARY_BUTTON} onClick={onStartNew}>
        Start new conversation
      </button>
      <button type="button" className={SECONDARY_BUTTON} onClick={onLeave}>
        Return to website
      </button>
    </div>
  );
}

export function EndedScreen({ confirmed, onDelete, ...leave }: Leave & { confirmed: boolean; onDelete: () => void }) {
  return (
    <Screen title="Conversation ended">
      <p>
        {confirmed
          ? "The chat has been cleared. Any consultation request you sent is still with our team."
          : "The chat has been cleared here. We couldn’t reach our server, so it will drop its copy when the session times out."}
      </p>
      <NextSteps {...leave} />
      <button type="button" className={`${TEXT_LINK} mt-2`} onClick={onDelete}>
        Delete this conversation
      </button>
    </Screen>
  );
}

export function DeletionScreen({ result, onRetry, ...leave }: Leave & { result: Deletion | "pending"; onRetry: () => void }) {
  if (result === "pending") {
    return (
      <Screen title="Deleting your conversation…" icon={<LoaderCircle aria-hidden="true" className="mb-3 size-10 animate-spin text-[#007C83] motion-reduce:animate-none" />}>
        <p role="status">Waiting for our server to confirm.</p>
      </Screen>
    );
  }
  if (result.status === "failed") {
    return (
      <Screen title="We couldn’t confirm the deletion" icon={<TriangleAlert aria-hidden="true" className="mb-3 size-10 text-amber-600" />}>
        <p>Your conversation may not have been deleted. Please try again.</p>
        <div className="mt-4 flex flex-col gap-2">
          <button type="button" className={PRIMARY_BUTTON} onClick={onRetry}>
            Try again
          </button>
          <a href={privacyMail} className={SECONDARY_BUTTON}>
            Email our team
          </a>
        </div>
      </Screen>
    );
  }
  const deleted = result.status === "completed";
  return (
    <Screen
      title={deleted ? "Conversation deleted" : "Nothing left to delete"}
      icon={<CircleCheck aria-hidden="true" className="mb-3 size-10 text-[#0E9F9A]" />}
    >
      {result.status === "completed" && IN_BROWSER && <p>This chat was only in this page, and it has been cleared.</p>}
      {result.status === "completed" && !IN_BROWSER && (
        <>
          <p>Our server has deleted this chat and any answers you shared from it for review.</p>
          <p className="mt-2 break-all text-slate-600">
            Deletion receipt: <span className="font-semibold">{result.receipt}</span>
          </p>
        </>
      )}
      {result.status === "nothing" && <p>Nothing from this conversation was sent to our server.</p>}
      {result.status === "expired" && (
        <p>The chat had already expired on our server. If you shared an answer for review, email us to have it erased.</p>
      )}
      <p className="mt-2 text-slate-600">Consultation requests you sent are separate records and are not affected.</p>
      <NextSteps {...leave} />
    </Screen>
  );
}
