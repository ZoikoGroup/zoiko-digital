"use client";

import { MessageCircle } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { fetchConfig } from "./api";
import AssistantAvatar from "./AssistantAvatar";
import styles from "./AssistantLauncher.module.css";
import { isVisibleHere } from "./rollout";
import { ASSISTANT_ENABLED, STAGED_RELEASE } from "./settings";

const loadPanel = () => import("./AssistantPanel");
// The panel is only downloaded when a visitor shows interest, so pages stay fast.
const AssistantPanel = dynamic(loadPanel, { ssr: false });

/** Pages with their own fixed bottom controls that the launcher must sit above. */
const RAISED_ROUTES = new Set(["/website-terms"]);

export default function AssistantLauncher() {
  const pathname = usePathname();
  // "closed" discards the conversation; "minimized" keeps the panel mounted and hidden.
  const [view, setView] = useState<"closed" | "open" | "minimized">("closed");
  const buttonRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const [offered, setOffered] = useState(!STAGED_RELEASE);

  // Wait to hear how widely the assistant is released, so the button never appears and then vanishes.
  useEffect(() => {
    if (!ASSISTANT_ENABLED || !STAGED_RELEASE) return;
    let gone = false;
    // If the service can't be reached, still show it: the panel then offers ways to contact the team.
    const decide = (show: boolean) => !gone && setOffered(show);
    fetchConfig(AbortSignal.timeout(4_000)).then(
      (config) => decide(isVisibleHere(config.rolloutPercent)),
      () => decide(true),
    );
    return () => {
      gone = true;
    };
  }, []);

  useEffect(() => {
    if (view !== "open" && restoreFocus.current) {
      restoreFocus.current = false;
      buttonRef.current?.focus();
    }
  }, [view]);

  if (!ASSISTANT_ENABLED || !offered) return null;

  function hide(next: "closed" | "minimized") {
    restoreFocus.current = true;
    setView(next);
  }

  return (
    <>
      {view !== "open" && (
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setView("open")}
          onPointerEnter={() => void loadPanel()}
          onFocus={() => void loadPanel()}
          // The visible "Chat with us" text is part of the name, so voice control users can say it.
          aria-label="Chat with us: open Zoiko Digital Assistant"
          aria-expanded={false}
          aria-haspopup="dialog"
          className={`${styles.launcher} fixed end-4 z-40 min-[601px]:end-6 ${
            RAISED_ROUTES.has(pathname)
              ? "bottom-36"
              : "bottom-[calc(1rem+env(safe-area-inset-bottom))] min-[601px]:bottom-6"
          }`}
        >
          <span className={styles.label}>Chat with us</span>
          <span className={styles.orb}>
            <span className={styles.ring} aria-hidden="true" />
            <span className={styles.face}>
              <AssistantAvatar size={62} />
            </span>
            <span className={styles.badge} aria-hidden="true">
              <MessageCircle className="size-3.5 fill-current" />
            </span>
          </span>
        </button>
      )}
      {view !== "closed" && (
        <AssistantPanel open={view === "open"} onMinimize={() => hide("minimized")} onClose={() => hide("closed")} />
      )}
    </>
  );
}
