import { Building2, CalendarDays, FileText, List, Rocket, User, type LucideIcon } from "lucide-react";
import { QUICK_ACTIONS, type IntentId, type QuickAction } from "../../../shared/assistant/catalog";
import AssistantAvatar from "./AssistantAvatar";

const ICONS: Record<IntentId, LucideIcon> = {
  project: Rocket,
  services: List,
  proposal: FileText,
  support: User,
  specialist: CalendarDays,
  industries: Building2,
};

interface Props {
  disabled: boolean;
  onSelect: (action: QuickAction) => void;
}

export default function Welcome({ disabled, onSelect }: Props) {
  return (
    <>
      <div className="flex items-start gap-3">
        <AssistantAvatar size={36} />
        <div className="rounded-2xl rounded-ss-md bg-[#F1F5F9] px-4 py-3 text-sm leading-6">
          <p dir="auto" className="font-bold">
            <span aria-hidden="true">👋 </span>Hi! I’m the Zoiko Digital Assistant.
          </p>
          <p dir="auto" className="mt-1">
            I help you explore our services, discuss new projects, transformation programmes, compliance and
            procurement (RFP) discussions, and support existing clients.
          </p>
          <p dir="auto" className="mt-2">How can I help you today?</p>
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-2" aria-label="Quick actions">
        {QUICK_ACTIONS.map((action) => {
          const Icon = ICONS[action.id];
          return (
            <li key={action.id}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onSelect(action)}
                className="flex h-full min-h-14 w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-start shadow-sm transition hover:border-[#14B8A6] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007C83] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Icon aria-hidden="true" className="size-5 shrink-0 text-[#0E9F9A]" />
                <span>
                  <span className="hidden text-[0.8125rem] font-bold leading-4 min-[601px]:block">{action.title}</span>
                  <span className="block text-[0.8125rem] font-bold leading-4 min-[601px]:hidden">{action.shortTitle}</span>
                  <span className="mt-0.5 hidden text-xs leading-4 text-slate-600 min-[601px]:block">
                    {action.description}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
