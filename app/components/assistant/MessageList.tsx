import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { ROUTES, SOURCES, type ReplyAction, type SourceId } from "../../../shared/assistant/catalog";
import type { FeedbackRequest } from "../../../shared/assistant/lifecycle";
import AnswerTools from "./AnswerTools";
import AssistantAvatar from "./AssistantAvatar";
import ListenButton from "./ListenButton";
import { spokenText } from "./speech";
import type { Turn, UserTurn } from "./state";

const formatTime = (at: number) => new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(at);

const ACTION_CLASS =
  "inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-[0.8125rem] font-semibold text-[#0F1F3D] hover:border-[#14B8A6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007C83]";

function ActionLink({ action, onNavigate }: { action: ReplyAction; onNavigate: () => void }) {
  // Resolved from the local allowlist: a URL sent by the server is never followed.
  const href = Object.hasOwn(ROUTES, action.routeId) ? ROUTES[action.routeId] : null;
  if (!href) return null;

  const content = (
    <>
      {action.label}
      <ArrowRight aria-hidden="true" className="rtl:rotate-180 size-4" />
    </>
  );
  return href.startsWith("/") ? (
    <Link href={href} className={ACTION_CLASS} onClick={onNavigate}>
      {content}
    </Link>
  ) : (
    <a href={href} className={ACTION_CLASS}>
      {content}
    </a>
  );
}

/** Pages the answer came from, resolved from the approved source list. */
function Sources({ ids, onNavigate }: { ids: SourceId[]; onNavigate: () => void }) {
  const known = ids.filter((id) => Object.hasOwn(SOURCES, id));
  if (known.length === 0) return null;
  return (
    <ul aria-label="Sources" className="mt-2 space-y-1.5">
      {known.map((id) => (
        <li key={id}>
          <Link
            href={SOURCES[id].path}
            onClick={onNavigate}
            className="flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[0.8125rem] hover:border-[#14B8A6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007C83]"
          >
            <FileText aria-hidden="true" className="size-4 shrink-0 text-[#0E9F9A]" />
            <span className="min-w-0 flex-1">
              <span className="block text-[0.6875rem] leading-4 text-slate-500">Source</span>
              <span className="block font-semibold leading-4">{SOURCES[id].title}</span>
            </span>
            <ArrowRight aria-hidden="true" className="rtl:rotate-180 size-4 shrink-0" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

const STATUS_TEXT = {
  failed: "Not sent",
  unconfirmed: "Connection interrupted. It may have been received.",
  canceled: "Canceled",
};
const TURN_BUTTON = "min-h-8 rounded px-1 font-semibold underline disabled:opacity-60";

interface Props {
  turns: Turn[];
  busy: boolean;
  feedbackDetailsEnabled: boolean;
  onRetry: (turn: UserTurn) => void;
  onCheck: (turn: UserTurn) => void;
  onRate: (messageId: string, feedback: FeedbackRequest) => Promise<boolean>;
  onNavigate: () => void;
}

export default function MessageList({ turns, busy, feedbackDetailsEnabled, onRetry, onCheck, onRate, onNavigate }: Props) {
  return (
    <>
      {turns.map((turn) =>
        turn.role === "user" ? (
          <div key={turn.id} className="flex flex-col items-end gap-1">
            <div className="max-w-[85%] rounded-2xl rounded-ee-md bg-[#0F1F3D] px-4 py-2.5 text-sm leading-6 text-white">
              <span className="sr-only">You said: </span>
              <p dir="auto" className="whitespace-pre-wrap break-words">{turn.label}</p>
              <p className="text-end text-[0.6875rem] text-slate-300">{formatTime(turn.at)}</p>
            </div>
            {turn.status !== "sent" && turn.status !== "sending" && (
              <div className="max-w-[85%] text-end text-xs text-red-700">
                <p>{STATUS_TEXT[turn.status]}</p>
                <p className="flex justify-end gap-3">
                  {turn.status === "unconfirmed" && (
                    <button type="button" disabled={busy} onClick={() => onCheck(turn)} className={TURN_BUTTON}>
                      Check
                    </button>
                  )}
                  <button type="button" disabled={busy} onClick={() => onRetry(turn)} className={TURN_BUTTON}>
                    Retry
                  </button>
                </p>
                {turn.note && (
                  <p role="status" className="text-slate-700">
                    {turn.note}
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          <div key={turn.id} className="flex items-start gap-3">
            <AssistantAvatar size={36} />
            <div className="min-w-0">
              <div className="space-y-2 rounded-2xl rounded-ss-md bg-[#F1F5F9] px-4 py-3 text-sm leading-6">
                <span className="sr-only">Assistant said: </span>
                {turn.reply.paragraphs.map((paragraph) => (
                  <p key={paragraph} dir="auto" className="break-words">
                    {paragraph}
                  </p>
                ))}
                {turn.reply.bullets && (
                  <ul className="list-disc ps-5">
                    {turn.reply.bullets.map((bullet) => (
                      <li key={bullet} dir="auto">{bullet}</li>
                    ))}
                  </ul>
                )}
                {turn.incomplete && <p className="text-xs font-semibold text-amber-800">Response incomplete</p>}
              </div>
              {turn.reply.sources && <Sources ids={turn.reply.sources} onNavigate={onNavigate} />}
              <div className="mt-2 flex flex-wrap gap-2 empty:hidden">
                {turn.reply.actions.map((action) => (
                  <ActionLink key={action.routeId} action={action} onNavigate={onNavigate} />
                ))}
              </div>
              {turn.outcome === "answered" && (
                <AnswerTools turn={turn} detailsEnabled={feedbackDetailsEnabled} onRate={onRate} />
              )}
              <div className="mt-1 flex items-center gap-2">
                <p className="text-[0.6875rem] text-slate-500">{formatTime(turn.at)}</p>
                <ListenButton id={turn.id} text={spokenText(turn.reply)} />
              </div>
            </div>
          </div>
        ),
      )}
    </>
  );
}
