"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowDown, ArrowRight, CalendarDays, Ellipsis, Minus } from "lucide-react";
import { QUICK_ACTIONS, ROUTES, type IntentId } from "../../../shared/assistant/catalog";
import AssistantAvatar from "./AssistantAvatar";
import Composer from "./Composer";
import ConfirmDialog from "./ConfirmDialog";
import ConsultationForm from "./ConsultationForm";
import { DeletionScreen, EndedScreen, PrivacyControls } from "./LifecycleScreens";
import MessageList from "./MessageList";
import { IN_BROWSER } from "./settings";
import RetryCountdown from "./RetryCountdown";
import SupportTriage from "./SupportTriage";
import type { Problem } from "./state";
import { canSpeak, primeSpeech, speak, spokenText, stopSpeaking, useCanSpeak } from "./speech";
import { useConsultation } from "./useConsultation";
import { useConversation, type Deletion } from "./useConversation";
import { useIsMobile, useModalOnMobile } from "./useDialogBehavior";
import Welcome from "./Welcome";

const ICON_BUTTON =
  "flex size-11 items-center justify-center rounded-lg border border-slate-200 text-[#0F1F3D] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007C83]";
const MENU_ITEM =
  "flex min-h-11 w-full items-center px-4 text-start text-sm hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#007C83]";

const PROBLEM_TEXT: Record<Problem["kind"], string> = {
  unavailable: "The assistant is unavailable right now. You can still contact our team.",
  rate_limited: "You're sending messages quickly. Please wait a moment, then try again.",
  expired: "Your session expired, so the assistant no longer remembers this chat. Retry to continue in a new one.",
};

/** What is shown instead of the conversation. */
type Screen =
  | { name: "privacy" }
  | { name: "ended"; confirmed: boolean; hadMessages: boolean }
  | { name: "deletion"; result: Deletion | "pending"; hadMessages: boolean };

const NOTICE = "mb-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[0.8125rem] leading-5 text-amber-950";

interface Props {
  open: boolean;
  onMinimize: () => void;
  onClose: () => void;
}

export default function AssistantPanel({ open, onMinimize, onClose }: Props) {
  const conversation = useConversation();
  const { state, online, answersEnabled, consultationsEnabled, feedbackDetailsEnabled, support, voiceEnabled } = conversation;
  const { submit, retry, check, cancel, end, reset, remove, rate, checkAvailability } = conversation;
  const consultation = useConsultation(conversation);
  const [draft, setDraft] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirming, setConfirming] = useState<"reset" | "end" | "delete" | null>(null);
  const [screen, setScreen] = useState<Screen | null>(null);
  const [atBottom, setAtBottom] = useState(true);
  /** A question asked by voice is answered aloud. */
  const dictated = useRef(false);
  const answerAloud = useRef(false);
  /** Off until the visitor asks: typed questions never make a sound by themselves. */
  const [readAloud, setReadAloud] = useState(false);
  const speechAvailable = useCanSpeak();
  /** Existing-client triage stays mounted once opened, so leaving it doesn't lose what was entered. */
  const [triage, setTriage] = useState<"none" | "open" | "kept">("none");

  const isMobile = useIsMobile();
  const panelRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useModalOnMobile(panelRef, open && isMobile);

  const pending = state.pendingId !== null;
  const rateLimited = state.problem?.kind === "rate_limited";
  const started = state.turns.length > 0;
  const inSupport = triage === "open" && !screen;
  const inForm = consultation.isOpen && !screen && !inSupport;
  const inChat = !consultation.isOpen && !screen && !inSupport;
  const hasContent = started || Boolean(draft) || consultation.dirty || triage !== "none";
  const ownMessages = state.turns.flatMap((turn) =>
    turn.role === "user" && turn.status === "sent" && "text" in turn.input ? [{ id: turn.id, text: turn.input.text }] : [],
  );

  // Nothing keeps talking once the conversation is out of sight.
  useEffect(() => {
    if (!open || !inChat) stopSpeaking();
  }, [open, inChat]);

  const lastTurn = state.turns.at(-1);
  const announced = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (lastTurn?.role !== "assistant" || announced.current === lastTurn.id) return;
    announced.current = lastTurn.id;
    const wanted = readAloud || answerAloud.current;
    answerAloud.current = false;
    if (wanted && open && inChat && canSpeak()) speak(lastTurn.id, spokenText(lastTurn.reply));
  }, [lastTurn, readAloud, open, inChat]);

  // Desktop goes straight to typing; on touch screens don't force the keyboard open.
  useEffect(() => {
    if (!open) return;
    const mobile = window.matchMedia("(max-width: 600px)").matches;
    (mobile ? titleRef : inputRef).current?.focus();
  }, [open]);

  /**
   * The transcript normally scrolls by itself. In a short panel (high zoom, large text) it
   * scrolls together with the composer, so this finds whichever is scrolling.
   */
  const scrollArea = useCallback(() => {
    const body = bodyRef.current;
    if (!body) return null;
    const shared = getComputedStyle(body).overflowY === "visible";
    const element = shared ? chatRef.current! : body;
    // Where the newest message ends, which in a short panel is above the composer.
    return { element, end: shared ? body.offsetHeight : body.scrollHeight };
  }, []);

  // Follow new content, but never pull the view away from someone reading earlier messages.
  const following = useRef(true);
  useEffect(() => {
    const area = scrollArea();
    if (area && state.turns.length > 0 && following.current) area.element.scrollTop = area.end - area.element.clientHeight;
  }, [state.turns, state.streaming, pending, open, scrollArea]);

  function handleScroll() {
    const area = scrollArea();
    if (!area) return;
    following.current = area.end - area.element.scrollTop - area.element.clientHeight < 40;
    setAtBottom(following.current);
  }

  function jumpToLatest() {
    following.current = true;
    setAtBottom(true);
    const area = scrollArea();
    area?.element.scrollTo({ top: area.end - area.element.clientHeight });
  }

  function choose(intentId: IntentId) {
    // When requests can be accepted, these two open the form instead of replying in the chat.
    if (consultationsEnabled && (intentId === "project" || intentId === "specialist")) {
      consultation.start(intentId === "project" ? "project" : "contact");
      return;
    }
    if (support.triage && intentId === "support") {
      setTriage("open");
      return;
    }
    const action = QUICK_ACTIONS.find((item) => item.id === intentId);
    if (!action || rateLimited) return;
    following.current = true;
    submit({ intentId }, action.title);
  }

  function sendDraft() {
    const text = draft.trim();
    following.current = true;
    answerAloud.current = dictated.current;
    dictated.current = false;
    if (answerAloud.current) {
      stopSpeaking();
      primeSpeech();
    }
    submit({ text }, text);
    setDraft("");
    inputRef.current?.focus();
  }

  /** Drops everything typed here; the chat itself is handled by the caller. */
  function clearDrafts() {
    stopSpeaking();
    consultation.reset();
    setTriage("none");
    setDraft("");
    setConfirming(null);
  }

  function startOver() {
    reset();
    clearDrafts();
    setScreen(null);
    checkAvailability();
    // The composer is hidden until the screen change has rendered.
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  async function endConversation() {
    const hadMessages = started;
    clearDrafts();
    const confirmed = await end();
    setScreen({ name: "ended", confirmed, hadMessages });
  }

  async function deleteConversation() {
    // After "End", or a failed attempt, the chat is already cleared here, so the screen remembers.
    const hadMessages = started || (screen !== null && screen.name !== "privacy" && screen.hadMessages);
    setConfirming(null);
    setScreen({ name: "deletion", result: "pending", hadMessages });
    const result = await remove(hadMessages);
    if (result.status !== "failed") clearDrafts();
    setScreen({ name: "deletion", result, hadMessages });
  }

  function ask(action: "reset" | "end" | "delete") {
    setMenuOpen(false);
    setConfirming(action);
  }

  function dismissConfirm() {
    setConfirming(null);
    menuButtonRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
    event.stopPropagation();
    if (menuOpen) {
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    } else if (confirming) {
      dismissConfirm();
    } else {
      onMinimize();
    }
  }

  // Following a link on a phone should reveal the page behind the full-screen dialog.
  const handleNavigate = () => {
    if (isMobile) onMinimize();
  };

  return (
    <div
      id="zoiko-assistant-panel"
      ref={panelRef}
      role="dialog"
      aria-modal={isMobile}
      aria-labelledby="zoiko-assistant-title"
      hidden={!open}
      onKeyDown={handleKeyDown}
      className={`fixed z-[60] flex-col overflow-hidden bg-white [container-type:size] text-[#0F1F3D] ${open ? "flex" : "hidden"} inset-x-0 top-0 h-dvh min-[601px]:inset-x-auto min-[601px]:top-auto min-[601px]:end-6 min-[601px]:bottom-6 min-[601px]:h-[min(45rem,calc(100dvh-48px))] min-[601px]:w-[min(26.25rem,calc(100vw-48px))] min-[601px]:rounded-2xl min-[601px]:border min-[601px]:border-slate-200 min-[601px]:shadow-[0_20px_60px_-12px_rgba(15,31,61,0.35)]`}
    >
      <header className="relative flex items-center gap-3 border-b border-slate-100 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] [@container(max-height:34rem)]:py-1.5">
        <span className="shrink-0 [@container(max-height:34rem)]:hidden">
          <AssistantAvatar size={48} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="zoiko-assistant-title" ref={titleRef} tabIndex={-1} className="text-base font-bold leading-5 outline-none">
            Zoiko Digital Assistant
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
            <span aria-hidden="true" className={`size-2 rounded-full ${state.problem?.kind === "unavailable" ? "bg-slate-400" : "bg-green-500"}`} />
            {IN_BROWSER ? "Automated assistant" : "AI assistant"}{state.problem?.kind === "unavailable" && " · unavailable"}
          </p>
        </div>

        <div
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
          }}
        >
          <button
            ref={menuButtonRef}
            type="button"
            className={ICON_BUTTON}
            aria-label="More options"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((value) => !value)}
          >
            <Ellipsis aria-hidden="true" className="size-5" />
          </button>
          {menuOpen && (
            <ul className="absolute end-4 top-full z-10 w-56 rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
              <li>
                <button
                  type="button"
                  className={`${MENU_ITEM} disabled:text-slate-400`}
                  disabled={!screen && !hasContent}
                  onClick={() => (screen && screen.name !== "privacy" ? startOver() : ask("reset"))}
                >
                  New conversation
                </button>
              </li>
              {speechAvailable && (
                <li>
                  <button
                    type="button"
                    aria-pressed={readAloud}
                    className={MENU_ITEM}
                    onClick={() => {
                      if (readAloud) stopSpeaking();
                      setReadAloud(!readAloud);
                      setMenuOpen(false);
                      menuButtonRef.current?.focus();
                    }}
                  >
                    Read answers aloud: {readAloud ? "on" : "off"}
                  </button>
                </li>
              )}
              <li>
                <button
                  type="button"
                  className={MENU_ITEM}
                  onClick={() => {
                    setMenuOpen(false);
                    setConfirming(null);
                    setScreen((current) => (current && current.name !== "privacy" ? current : { name: "privacy" }));
                  }}
                >
                  Privacy controls
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className={`${MENU_ITEM} disabled:text-slate-400`}
                  disabled={Boolean(screen && screen.name !== "privacy")}
                  onClick={() => ask("end")}
                >
                  End conversation
                </button>
              </li>
            </ul>
          )}
        </div>
        <button type="button" className={ICON_BUTTON} aria-label="Minimize assistant" onClick={onMinimize}>
          <Minus aria-hidden="true" className="size-5" />
        </button>
      </header>

      {confirming === "reset" && (
        <ConfirmDialog title="Start a new conversation?" confirmLabel="Start new" cancelLabel="Keep chatting" onConfirm={startOver} onCancel={dismissConfirm}>
          <p>
            Your current conversation will end{consultation.dirty && " and your unsent request will be lost"}. This does not
            delete submitted consultation requests.
          </p>
        </ConfirmDialog>
      )}
      {confirming === "end" && (
        <ConfirmDialog title="End this conversation?" confirmLabel="End conversation" cancelLabel="Keep chatting" onConfirm={() => void endConversation()} onCancel={dismissConfirm}>
          <p>
            The chat will be cleared{consultation.dirty && ", along with your unsent request"}. This does not delete submitted
            consultation requests.
          </p>
        </ConfirmDialog>
      )}
      {confirming === "delete" && (
        <ConfirmDialog title="Delete this conversation?" confirmLabel="Delete conversation" cancelLabel="Cancel" destructive onConfirm={() => void deleteConversation()} onCancel={dismissConfirm}>
          <p>{IN_BROWSER ? "This clears the chat from this page." : "This deletes the chat from our server, with any answers you shared from it for review."}</p>
          <p>
            It does not delete consultation requests you have sent.
            {answersEnabled && " Our AI provider may keep typed questions for a limited time under its own policy."}
          </p>
        </ConfirmDialog>
      )}

      {screen?.name === "privacy" && (
        <PrivacyControls
          answersEnabled={answersEnabled}
          canDelete={started || consultation.dirty || consultation.status.state === "received"}
          onBack={() => setScreen(null)}
          onDelete={() => ask("delete")}
          onNavigate={handleNavigate}
        />
      )}
      {screen?.name === "ended" && (
        <EndedScreen confirmed={screen.confirmed} onDelete={() => ask("delete")} onStartNew={startOver} onLeave={onClose} />
      )}
      {screen?.name === "deletion" && (
        <DeletionScreen result={screen.result} onRetry={() => void deleteConversation()} onStartNew={startOver} onLeave={onClose} />
      )}

      {triage !== "none" && (
        <div className={inSupport ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
          <SupportTriage
            portalEnabled={support.portal}
            messages={ownMessages}
            ensureSession={conversation.ensureSession}
            onClose={() => {
              setTriage("kept");
              requestAnimationFrame(() => inputRef.current?.focus());
            }}
            onNavigate={handleNavigate}
          />
        </div>
      )}

      {inForm && <ConsultationForm flow={consultation} messages={ownMessages} onNavigate={handleNavigate} />}

      {/* The conversation stays mounted behind other screens, so nothing is lost. */}
      <div
        ref={chatRef}
        onScroll={handleScroll}
        className={inChat ? "flex min-h-0 flex-1 flex-col [@container(max-height:34rem)]:block [@container(max-height:34rem)]:overflow-y-auto" : "hidden"}
      >
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div ref={bodyRef} onScroll={handleScroll} role="log" aria-busy={pending} aria-label="Conversation" tabIndex={0} className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4 [@container(max-height:34rem)]:overflow-visible">
          <Welcome disabled={pending || rateLimited || !online} onSelect={(action) => choose(action.id)} />
          <MessageList
            turns={state.turns}
            busy={pending || rateLimited || !online}
            feedbackDetailsEnabled={feedbackDetailsEnabled}
            onRetry={retry}
            onCheck={check}
            onRate={rate}
            onNavigate={handleNavigate}
          />
          {/* Provisional text is hidden from screen readers; they hear the final answer once. */}
          {state.streaming && (
            <div aria-hidden="true" className="flex items-start gap-3">
              <AssistantAvatar size={36} />
              <p className="min-w-0 whitespace-pre-wrap break-words rounded-2xl rounded-ss-md bg-[#F1F5F9] px-4 py-3 text-sm leading-6">
                {state.streaming}
              </p>
            </div>
          )}
          {pending && <p className="ps-12 text-sm text-slate-600">Assistant is replying…</p>}
        </div>
        {!atBottom && started && (
          <button
            type="button"
            onClick={jumpToLatest}
            className="absolute bottom-2 left-1/2 flex min-h-9 -translate-x-1/2 items-center gap-1 rounded-full [@container(max-height:34rem)]:hidden border border-slate-300 bg-white px-3 text-xs font-semibold shadow-md focus-visible:outline-2 focus-visible:outline-[#007C83]"
          >
            <ArrowDown aria-hidden="true" className="size-3.5" /> Jump to latest
          </button>
        )}
      </div>

      <footer className="border-t border-slate-100 px-4 pt-3 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {!online && (
          <div role="alert" className={NOTICE}>
            <p>You’re offline. Nothing is sent until you reconnect and press send.</p>
          </div>
        )}
        {online && state.problem && (
          <div role="alert" className={NOTICE}>
            <p>{PROBLEM_TEXT[state.problem.kind]}</p>
            {state.problem.kind === "rate_limited" && <RetryCountdown until={state.problem.retryAt} />}
            {state.problem.kind === "expired" ? (
              <button type="button" className="font-semibold underline" onClick={() => ask("reset")}>
                Start new conversation
              </button>
            ) : (
              <p className="mt-1 flex flex-wrap gap-x-4 font-semibold">
                <Link href={ROUTES.support} className="underline" onClick={handleNavigate}>
                  Help Center
                </Link>
                <a href={ROUTES.email} className="underline">
                  Email our team
                </a>
                {state.problem.kind === "unavailable" && (
                  <button type="button" className="font-semibold underline" onClick={() => checkAvailability()}>
                    Check again
                  </button>
                )}
              </p>
            )}
          </div>
        )}

        {started && !confirming && (
          <div className="mb-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={pending || rateLimited || !online}
              onClick={() => choose("project")}
              className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#2EF2DA] px-2 text-[0.8125rem] font-bold text-[#0F1F3D] hover:bg-[#25dcc6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007C83] disabled:opacity-60"
            >
              Discuss my project <ArrowRight aria-hidden="true" className="rtl:rotate-180 size-4 max-[359px]:hidden" />
            </button>
            <button
              type="button"
              disabled={pending || rateLimited || !online}
              onClick={() => choose("specialist")}
              className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#0F1F3D] px-2 text-[0.8125rem] font-bold hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007C83] disabled:opacity-60"
            >
              <CalendarDays aria-hidden="true" className="size-4 max-[359px]:hidden" /> Talk to a specialist
            </button>
          </div>
        )}

        <Composer
          inputRef={inputRef}
          value={draft}
          pending={pending}
          blocked={rateLimited || !online}
          onChange={(value) => {
            if (!value) dictated.current = false;
            setDraft(value);
          }}
          onSend={sendDraft}
          onStop={cancel}
          voice={
            voiceEnabled
              ? {
                  active: open && inChat,
                  ensureSession: conversation.ensureSession,
                  onDictate: () => {
                    dictated.current = true;
                  },
                }
              : undefined
          }
        />
        <p id="zoiko-assistant-disclaimer" className="mt-2 text-center text-[0.6875rem] leading-4 text-slate-600">
          {IN_BROWSER ? "" : "AI can make mistakes. "}Don’t share passwords or confidential information.{" "}
          {answersEnabled && "Typed questions are processed by a third-party AI service. "}
          {voiceEnabled &&
            (IN_BROWSER
              ? "Voice input is processed by your browser’s speech service. "
              : "Voice input may be processed by your browser’s speech service or ours; we don’t keep audio. ")}
          <Link href={ROUTES.privacy} className="underline" onClick={handleNavigate}>
            Privacy &amp; responsible use
          </Link>
        </p>
      </footer>
      </div>
    </div>
  );
}
