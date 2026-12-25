import { useId, useState } from "react";
import { Check, Copy, ThumbsDown, ThumbsUp } from "lucide-react";
import { FEEDBACK_REASONS, MAX_COMMENT, type FeedbackReason, type FeedbackRequest } from "../../../shared/assistant/lifecycle";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "./buttons";
import type { AssistantTurn } from "./state";

const SMALL_BUTTON =
  "inline-flex min-h-8 items-center gap-1 rounded-md px-2 text-xs text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#007C83] aria-pressed:bg-teal-50 aria-pressed:font-semibold aria-pressed:text-[#007C83]";

interface Props {
  turn: AssistantTurn;
  detailsEnabled: boolean;
  onRate: (messageId: string, feedback: FeedbackRequest) => Promise<boolean>;
}

type Stage = "idle" | "form" | "sending" | "thanks" | "failed";

/** Optional rating, reason and report for one answer. Nothing is required of the visitor. */
export default function AnswerTools({ turn, detailsEnabled, onRate }: Props) {
  const [copied, setCopied] = useState(false);
  const [stage, setStage] = useState<Stage>("idle");
  const [reason, setReason] = useState<FeedbackReason | undefined>();
  const [comment, setComment] = useState("");
  const [share, setShare] = useState(false);
  const id = useId();
  const { messageId, helpful } = turn;
  const formOpen = stage === "form" || stage === "sending" || stage === "failed";

  async function copy() {
    try {
      await navigator.clipboard.writeText(turn.reply.paragraphs.join("\n\n"));
      setCopied(true);
    } catch {
      // Clipboard access can be blocked; the text stays selectable.
    }
  }

  async function quickRate(rating: "up" | "down") {
    const saved = await onRate(messageId!, { rating });
    setStage(!saved ? "failed" : rating === "up" ? "thanks" : "form");
  }

  async function sendDetails() {
    setStage("sending");
    const saved = await onRate(messageId!, {
      rating: "down",
      reason,
      ...(detailsEnabled && { comment: comment.trim() || undefined, includeExchange: share }),
    });
    setStage(saved ? "thanks" : "failed");
  }

  function report() {
    setReason("incorrect");
    setStage("form");
  }

  return (
    <div className="mt-1">
      <div className="flex flex-wrap items-center gap-1">
        {messageId && (
          <>
            <span className="text-xs text-slate-600">Helpful?</span>
            <button type="button" className={SMALL_BUTTON} aria-pressed={helpful === true} onClick={() => void quickRate("up")}>
              <ThumbsUp aria-hidden="true" className="size-3.5" /> Yes
            </button>
            <button type="button" className={SMALL_BUTTON} aria-pressed={helpful === false} onClick={() => void quickRate("down")}>
              <ThumbsDown aria-hidden="true" className="size-3.5" /> No
            </button>
          </>
        )}
        <button type="button" className={SMALL_BUTTON} onClick={() => void copy()}>
          {copied ? <Check aria-hidden="true" className="size-3.5" /> : <Copy aria-hidden="true" className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
        {messageId && !formOpen && (
          <button type="button" className={`${SMALL_BUTTON} underline`} onClick={report}>
            Report incorrect answer
          </button>
        )}
      </div>

      <p role="status" className="text-xs text-slate-700">
        {stage === "thanks" && "Thank you for your feedback."}
        {stage === "failed" && "Your feedback couldn’t be sent. Please try again."}
      </p>

      {messageId && formOpen && (
        <form
          aria-label="Feedback on this answer"
          className="mt-1 space-y-2 rounded-lg border border-slate-200 p-3"
          onSubmit={(event) => {
            event.preventDefault();
            void sendDetails();
          }}
        >
          <fieldset>
            <legend className="text-xs font-semibold">What was wrong? (optional)</legend>
            <div className="mt-1 flex flex-wrap gap-x-4">
              {(Object.keys(FEEDBACK_REASONS) as FeedbackReason[]).map((value) => (
                <label key={value} className="flex min-h-8 items-center gap-1.5 text-[0.8125rem]">
                  <input type="radio" name={`${id}-reason`} className="accent-[#007C83]" checked={reason === value} onChange={() => setReason(value)} />
                  {FEEDBACK_REASONS[value]}
                </label>
              ))}
            </div>
          </fieldset>
          {detailsEnabled && (
            <>
              <label className="block text-xs font-semibold" htmlFor={`${id}-comment`}>
                Comment (optional)
              </label>
              <textarea
                id={`${id}-comment`}
                rows={2}
                maxLength={MAX_COMMENT}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                aria-describedby={`${id}-hint`}
                className="block w-full rounded-lg border border-slate-300 px-2 py-1.5 text-base focus-visible:outline-2 focus-visible:outline-[#007C83] min-[601px]:text-sm"
              />
              <p id={`${id}-hint`} className="text-[0.6875rem] text-slate-600">
                Don’t include personal or confidential details.
              </p>
              <label className="flex items-start gap-2 text-[0.8125rem] leading-5">
                <input type="checkbox" className="mt-1 accent-[#007C83]" checked={share} onChange={(event) => setShare(event.target.checked)} />
                Share this question and answer with our team so they can check it
              </label>
            </>
          )}
          <div className="flex gap-2">
            <button type="submit" className={PRIMARY_BUTTON} disabled={stage === "sending"}>
              {stage === "sending" ? "Sending…" : "Send feedback"}
            </button>
            <button type="button" className={SECONDARY_BUTTON} onClick={() => setStage("idle")}>
              Skip
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
