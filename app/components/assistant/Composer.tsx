import type { KeyboardEvent, Ref } from "react";
import { SendHorizontal, Square } from "lucide-react";
import { MAX_MESSAGE_LENGTH } from "../../../shared/assistant/catalog";
import VoiceButton from "./VoiceButton";

const COUNTER_FROM = MAX_MESSAGE_LENGTH - 200;

interface Props {
  inputRef: Ref<HTMLTextAreaElement>;
  value: string;
  pending: boolean;
  blocked: boolean;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  /** Shown when recordings can be turned into text. */
  voice?: {
    active: boolean;
    ensureSession: () => Promise<string>;
    /** Speech has just been written into the box. */
    onDictate: () => void;
  };
}

export default function Composer({ inputRef, value, pending, blocked, onChange, onSend, onStop, voice }: Props) {
  const canSend = value.trim().length > 0 && !pending && !blocked;

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Don't send while an input method editor is still composing a character.
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (canSend) onSend();
  }

  return (
    <form
      className="flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (canSend) onSend();
      }}
    >
      {voice && (
        <VoiceButton
          active={voice.active}
          ensureSession={voice.ensureSession}
          disabled={blocked}
          draft={value}
          onDraft={(text) => {
            voice.onDictate();
            onChange(text);
            // Keep the newest words in view as a long message grows.
            requestAnimationFrame(() => {
              const box = document.getElementById("zoiko-assistant-input");
              if (box) box.scrollTop = box.scrollHeight;
            });
          }}
        />
      )}

      <div className="relative min-w-0 flex-1">
        <label htmlFor="zoiko-assistant-input" className="sr-only">
          Your message
        </label>
        <textarea
          id="zoiko-assistant-input"
          ref={inputRef}
          rows={1}
          value={value}
          dir="auto"
          maxLength={MAX_MESSAGE_LENGTH}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about your project…"
          aria-describedby="zoiko-assistant-disclaimer"
          className="field-sizing-content block max-h-28 min-h-11 w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base leading-6 placeholder:text-slate-500 focus-visible:border-[#007C83] focus-visible:outline-2 focus-visible:outline-[#007C83] min-[601px]:text-sm"
        />
        {value.length >= COUNTER_FROM && (
          <p className="absolute -top-5 end-0 rounded bg-white px-1 text-[0.6875rem] text-slate-600" role="status">
            {value.length} / {MAX_MESSAGE_LENGTH}
          </p>
        )}
      </div>

      {pending ? (
        <button
          type="button"
          onClick={onStop}
          aria-label="Stop"
          className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#0F1F3D] text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007C83]"
        >
          <Square aria-hidden="true" className="size-4 fill-current" />
        </button>
      ) : (
        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send message"
          className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#0F1F3D] text-[#2EF2DA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007C83] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <SendHorizontal aria-hidden="true" className="size-5" />
        </button>
      )}
    </form>
  );
}
