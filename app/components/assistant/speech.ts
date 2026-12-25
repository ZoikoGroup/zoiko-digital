/** Reading answers aloud with the browser's own voices. One thing is read at a time. */
import { useSyncExternalStore } from "react";
import type { Reply } from "../../../shared/assistant/catalog";

export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;

export const spokenText = (reply: Reply) => [...reply.paragraphs, ...(reply.bullets ?? [])].join(". ");

let speaking: string | null = null;
const listeners = new Set<() => void>();

function set(id: string | null) {
  speaking = id;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export function stopSpeaking() {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
  set(null);
}

/** Some browsers only let a page speak later if it first spoke during a tap or key press. */
export function primeSpeech() {
  if (canSpeak()) window.speechSynthesis.speak(new SpeechSynthesisUtterance(""));
}

export function speak(id: string, text: string) {
  stopSpeaking();
  // A voice installed on the device is preferred: the text then stays on it.
  const english = window.speechSynthesis.getVoices().filter((voice) => voice.lang.startsWith("en"));
  const voice = english.find((item) => item.localService) ?? english[0];
  // Some browsers cut off long utterances, so each sentence is queued on its own.
  const sentences = text.match(/[^.!?]+(?:[.!?]+(?=\s|$)|[.!?]+|$)/g) ?? [text];
  set(id);
  sentences.forEach((sentence, index) => {
    const utterance = new SpeechSynthesisUtterance(sentence.trim());
    utterance.lang = voice?.lang ?? "en-US";
    if (voice) utterance.voice = voice;
    if (index === sentences.length - 1) {
      utterance.onend = utterance.onerror = () => {
        if (speaking === id) set(null);
      };
    }
    window.speechSynthesis.speak(utterance);
  });
}

export const useSpeakingId = () => useSyncExternalStore(subscribe, () => speaking, () => null);

export const useCanSpeak = () => useSyncExternalStore(subscribe, canSpeak, () => false);
