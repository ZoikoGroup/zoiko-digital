"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LoaderCircle, Mic, Square } from "lucide-react";
import { AUDIO_TYPES, MAX_RECORDING_SECONDS } from "../../../shared/assistant/catalog";
import { transcribe } from "./api";
import { stopSpeaking } from "./speech";

const canRecord = () => typeof window.MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
const never = () => () => {};
const CHECK_HINT = "Check the text, then send it.";

interface Props {
  /** False when the message box is out of sight: the microphone must not stay on. */
  active: boolean;
  disabled: boolean;
  /** What is in the message box now. */
  draft: string;
  ensureSession: () => Promise<string>;
  onText: (text: string) => void;
}

/** Records a short message and turns it into text for the visitor to check before sending. */
export default function VoiceButton({ active, disabled, draft, ensureSession, onText }: Props) {
  const supported = useSyncExternalStore(never, canRecord, () => false);
  const [state, setState] = useState<"idle" | "starting" | "recording" | "working">("idle");
  const [notice, setNotice] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const discard = useRef(false);
  const wanted = useRef(active);
  // The box may have been edited while the recording was being processed.
  const deliver = useRef(onText);
  useEffect(() => {
    deliver.current = onText;
    wanted.current = active;
  });

  useEffect(() => {
    if (active) return;
    discard.current = true;
    if (recorder.current?.state === "recording") recorder.current.stop();
  }, [active]);
  useEffect(
    () => () => {
      discard.current = true;
      if (recorder.current?.state === "recording") recorder.current.stop();
    },
    [],
  );

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  async function start() {
    setNotice("");
    setState("starting");
    stopSpeaking();
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      setState("idle");
      setNotice(
        (error as Error).name === "NotAllowedError"
          ? "Microphone access is blocked. Allow it in your browser, or type instead."
          : "No working microphone was found. Please type instead.",
      );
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
        if (text) deliver.current(text);
        setNotice(text ? CHECK_HINT : "I didn’t catch that. Please try again or type.");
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
        onClick={() => (recording ? recorder.current?.stop() : void start())}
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
