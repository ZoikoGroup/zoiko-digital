import { Square, Volume2 } from "lucide-react";
import { speak, stopSpeaking, useCanSpeak, useSpeakingId } from "./speech";

export default function ListenButton({ id, text }: { id: string; text: string }) {
  const available = useCanSpeak();
  const active = useSpeakingId() === id;
  if (!available) return null;

  return (
    <button
      type="button"
      onClick={() => (active ? stopSpeaking() : speak(id, text))}
      className="inline-flex min-h-8 items-center gap-1 rounded-md px-2 text-xs text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#007C83]"
    >
      {active ? <Square aria-hidden="true" className="size-3 fill-current" /> : <Volume2 aria-hidden="true" className="size-3.5" />}
      {active ? "Stop reading" : "Listen"}
    </button>
  );
}
