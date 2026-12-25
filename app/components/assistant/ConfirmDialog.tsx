import type { ReactNode } from "react";
import { DANGER_BUTTON, PRIMARY_BUTTON, SECONDARY_BUTTON } from "./buttons";

interface Props {
  title: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  /** Destructive choices start with focus on Cancel, so Enter can't delete by accident. */
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Inline confirmation above the conversation. Escape is handled by the panel. */
export default function ConfirmDialog({ title, children, confirmLabel, cancelLabel, destructive, onConfirm, onCancel }: Props) {
  return (
    <div
      role="alertdialog"
      aria-labelledby="zoiko-assistant-confirm-title"
      aria-describedby="zoiko-assistant-confirm-text"
      className="m-3 mb-0 max-h-[60%] shrink-0 overflow-y-auto rounded-lg border border-slate-300 p-3"
    >
      <p id="zoiko-assistant-confirm-title" className="text-sm font-bold">
        {title}
      </p>
      <div id="zoiko-assistant-confirm-text" className="mt-1 space-y-1 text-[0.8125rem] leading-5 text-slate-700">
        {children}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" autoFocus={!destructive} onClick={onConfirm} className={destructive ? DANGER_BUTTON : PRIMARY_BUTTON}>
          {confirmLabel}
        </button>
        <button type="button" autoFocus={destructive} onClick={onCancel} className={SECONDARY_BUTTON}>
          {cancelLabel}
        </button>
      </div>
    </div>
  );
}
