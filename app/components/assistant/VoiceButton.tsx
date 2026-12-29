"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LoaderCircle, Mic, Square } from "lucide-react";
import { AUDIO_TYPES, MAX_MESSAGE_LENGTH, MAX_RECORDING_SECONDS } from "../../../shared/assistant/catalog";
import { transcribe } from "./api";
import { IN_BROWSER } from "./settings";
import { stopSpeaking } from "./speech";

/** The browser's own speech recognition, which writes words as they are spoken. Not in every browser. */
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type SpeechWindow = { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };

const recognitionType = () =>
  (window as unknown as SpeechWindow).SpeechRecognition ?? (window as unknown as SpeechWindow).webkitSpeechRecognition;
// A recording needs the API to turn it into text.
const canRecord = () => !IN_BROWSER && typeof window.MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
const canDictate = () => Boolean(recognitionType()) || canRecord();
const joined = (before: string, spoken: string) => `${before} ${spoken}`.trim().slice(0, MAX_MESSAGE_LENGTH);

const BLOCKED = "Microphone access is blocked. Allow it in your browser, or type instead.";
const NO_MICROPHONE = "No working microphone was found. Please type instead.";
const NOT_HEARD = "I didn’t catch that. Please try again or type.";
const never = () => () => {};
const CHECK_HINT = "Check the text, then send it.";

interface Props {
  /** False when the message box is out of sight: the microphone must not stay on. */
  active: boolean;
  disabled: boolean;
  /** What is in the message box now. */
  draft: string;
  ensureSession: () => Promise<string>;
  /** Replaces what is in the message box. */
  onDraft: (value: string) => void;
}

/**
 * Turns speech into text for the visitor to check before sending. Where the browser can recognise
 * speech, words appear while they are spoken. Elsewhere a short recording is transcribed after stop.
 */
export default function VoiceButton({ active, disabled, draft, ensureSession, onDraft }: Props) {
  const supported = useSyncExternalStore(never, canDictate, () => false);
  const [state, setState] = useState<"idle" | "starting" | "recording" | "working">("idle");
  const [notice, setNotice] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const discard = useRef(false);
  const live = useRef<Recognition | null>(null);
  /** What live recognition last put in the box. Anything else there means the visitor changed it. */
  const written = useRef("");
  const liveFailed = useRef(false);
  const wanted = useRef(active);
  // The box may have been edited while the recording was being processed.
  const latest = useRef({ draft, onDraft });
  useEffect(() => {
    latest.current = { draft, onDraft };
    wanted.current = active;
  });

  // Sending or typing during live recognition ends it, so later words don't overwrite the box.
  useEffect(() => {
    if (!live.current || draft === written.current) return;
    live.current.abort();
  }, [draft]);

  useEffect(() => {
    if (active) return;
    discard.current = true;
    live.current?.abort();
    if (recorder.current?.state === "recording") recorder.current.stop();
  }, [active]);
  useEffect(
    () => () => {
      discard.current = true;
      live.current?.abort();
      if (recorder.current?.state === "recording") recorder.current.stop();
    },
    [],
  );

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  function start() {
    setNotice("");
    stopSpeaking();
    const Type = recognitionType();
    if (Type && !(liveFailed.current && canRecord())) dictate(new Type());
    else void record();
  }

  function stop() {
    if (live.current) live.current.stop();
    else recorder.current?.stop();
  }

  function dictate(recognition: Recognition) {
    const before = draft.trim();
    let heard = false;
    let failure = "";
    written.current = draft;
    recognition.lang = navigator.language.startsWith("en") ? navigator.language : "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      if (live.current !== recognition || latest.current.draft !== written.current) return;
      const spoken = Array.from(event.results, (result) => result[0].transcript.trim()).join(" ").trim();
      if (!spoken) return;
      heard = true;
      written.current = joined(before, spoken);
      latest.current = { ...latest.current, draft: written.current };
      latest.current.onDraft(written.current);
    };
    recognition.onerror = (event) => {
      failure = event.error;
    };
    const limit = setTimeout(() => recognition.stop(), MAX_RECORDING_SECONDS * 1000);
    recognition.onend = () => {
      clearTimeout(limit);
      if (live.current !== recognition) return;
      live.current = null;
      setState("idle");
      if (failure === "aborted") return;
      if (heard) setNotice(CHECK_HINT);
      else if (failure === "not-allowed") setNotice(BLOCKED);
      else if (failure === "audio-capture") setNotice(NO_MICROPHONE);
      else if (failure && failure !== "no-speech") {
        // The browser's speech service can't be reached here, so record instead.
        liveFailed.current = true;
        if (canRecord() && wanted.current) void record();
        else setNotice("Voice input isn’t available right now. Please type instead.");
      } else setNotice(NOT_HEARD);
    };
    try {
      recognition.start();
    } catch {
      clearTimeout(limit);
      liveFailed.current = true;
      void record();
      return;
    }
    live.current = recognition;
    setState("recording");
  }

  async function record() {
    setState("starting");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      setState("idle");
      setNotice((error as Error).name === "NotAllowedError" ? BLOCKED : NO_MICROPHONE);
      return;
    }
    const release = () => stream.getTracks().forEach((track) => track.stop());
    const type = AUDIO_TYPES.find((item) => MediaRecorder.isTypeSupported(item));
    // The visitor may have closed the chat while the browser was asking for permission.
    if (!wanted.current || !type) {
      release();
      setState("idle");
      return;
    }

    const next = new MediaRecorder(stream, { mimeType: type, audioBitsPerSecond: 32_000 });
    const chunks: Blob[] = [];
    const startedAt = Date.now();
    const limit = setTimeout(() => next.state === "recording" && next.stop(), MAX_RECORDING_SECONDS * 1000);
    next.ondataavailable = (event) => chunks.push(event.data);
    next.onstop = async () => {
      clearTimeout(limit);
      release();
      if (discard.current || Date.now() - startedAt < 500) {
        setState("idle");
        if (!discard.current) setNotice("That was too short. Press the microphone, speak, then press stop.");
        return;
      }
      setState("working");
      try {
        const { text } = await transcribe(await ensureSession(), new Blob(chunks, { type }));
        if (discard.current) return;
        if (text) latest.current.onDraft(joined(latest.current.draft.trim(), text));
        setNotice(text ? CHECK_HINT : NOT_HEARD);
      } catch {
        setNotice("Voice input isn’t available right now. Please type instead.");
      } finally {
        setState("idle");
      }
    };
    discard.current = false;
    recorder.current = next;
    next.start();
    setState("recording");
  }

  // Once the box has been sent or cleared there is nothing left to check.
  if (notice === CHECK_HINT && !draft) setNotice("");

  if (!supported) return null;
  const recording = state === "recording";
  const busy = state === "starting" || state === "working";

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        disabled={busy || (disabled && !recording)}
        onClick={recording ? stop : start}
        aria-label={recording ? "Stop recording" : "Start voice input"}
        title={recording ? "Stop recording" : "Start voice input"}
        className={`flex size-11 items-center justify-center rounded-lg border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007C83] disabled:opacity-60 ${
          recording ? "border-[#B42318] bg-[#B42318] text-white" : "border-slate-200 text-[#0F1F3D] hover:bg-slate-50"
        }`}
      >
        {recording ? (
          <Square aria-hidden="true" className="size-4 fill-current" />
        ) : busy ? (
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin motion-reduce:animate-none" />
        ) : (
          <Mic aria-hidden="true" className="size-5" />
        )}
      </button>
      {/* Always present, so screen readers hear each change. */}
      <p
        role="status"
        className={`absolute bottom-full start-0 z-10 mb-1 w-60 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs leading-4 text-slate-700 shadow-md ${
          recording || state === "working" || notice ? "" : "sr-only"
        }`}
      >
        {recording ? "Listening… press stop when you’re done." : state === "working" ? "Turning speech into text…" : notice}
      </p>
    </div>
  );
}
