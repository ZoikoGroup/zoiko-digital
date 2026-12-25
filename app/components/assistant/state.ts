// Pure conversation state. Only type imports, so it can be unit-tested directly with Node.
import type { MessageInput, Outcome, Reply } from "../../../shared/assistant/catalog";

export type Problem =
  | { kind: "unavailable" }
  | { kind: "rate_limited"; retryAt: number }
  | { kind: "expired" };

export interface UserTurn {
  role: "user";
  id: string;
  label: string;
  input: MessageInput;
  at: number;
  /** "unconfirmed": the connection broke, so the server may or may not have it. */
  status: "sending" | "sent" | "failed" | "unconfirmed" | "canceled";
  /** Result of checking an unconfirmed message. */
  note?: string;
}

export interface AssistantTurn {
  role: "assistant";
  id: string;
  reply: Reply;
  at: number;
  outcome?: Outcome;
  /** Server ID, needed to rate the answer. */
  messageId?: string;
  /** Stopped or interrupted part-way: unverified text. */
  incomplete?: boolean;
  helpful?: boolean;
}

export type Turn = UserTurn | AssistantTurn;

export interface ConversationState {
  turns: Turn[];
  pendingId: string | null;
  /** Provisional text of the answer being generated. */
  streaming: string;
  problem: Problem | null;
}

export type ConversationAction =
  | { type: "submit"; id: string; label: string; input: MessageInput; at: number }
  | { type: "retry"; id: string }
  | { type: "delta"; id: string; text: string }
  | { type: "reply"; id: string; reply: Reply; at: number; outcome?: Outcome; messageId?: string }
  | { type: "fail"; id: string; problem: Problem; unconfirmed?: boolean; at: number }
  /** The server turned out to have an answer for a message we had given up on. */
  | { type: "recover"; id: string; reply: Reply; at: number; outcome: Outcome; messageId: string; helpful?: boolean }
  | { type: "note"; id: string; note: string; status?: UserTurn["status"] }
  | { type: "cancel"; at: number }
  | { type: "feedback"; messageId: string; helpful: boolean }
  | { type: "problem"; problem: Problem | null }
  | { type: "reset" };

export const initialState: ConversationState = { turns: [], pendingId: null, streaming: "", problem: null };

const setStatus = (turns: Turn[], id: string, status: UserTurn["status"], note?: string): Turn[] =>
  turns.map((turn) => (turn.role === "user" && turn.id === id ? { ...turn, status, note } : turn));

const replyId = (id: string) => `${id}:reply`;

/** Keeps whatever had arrived, clearly marked as unfinished. */
function keepPartial(turns: Turn[], id: string, text: string, at: number): Turn[] {
  if (!text.trim()) return turns;
  const reply = { paragraphs: [text.trim()], actions: [] };
  return insertAnswer(turns, id, { role: "assistant", id: replyId(id), reply, at, incomplete: true });
}

/** Places the answer directly after the message it answers. */
function insertAnswer(turns: Turn[], id: string, answer: AssistantTurn): Turn[] {
  const index = turns.findIndex((turn) => turn.id === id);
  return [...turns.slice(0, index + 1), answer, ...turns.slice(index + 1)];
}

export function reducer(state: ConversationState, action: ConversationAction): ConversationState {
  switch (action.type) {
    case "submit":
      if (state.pendingId) return state;
      return {
        turns: [
          ...state.turns,
          { role: "user", id: action.id, label: action.label, input: action.input, at: action.at, status: "sending" },
        ],
        pendingId: action.id,
        streaming: "",
        problem: null,
      };
    case "retry":
      if (state.pendingId) return state;
      return {
        // Any partial answer from the earlier attempt is dropped.
        turns: setStatus(state.turns, action.id, "sending").filter((turn) => turn.id !== replyId(action.id)),
        pendingId: action.id,
        streaming: "",
        problem: null,
      };
    case "delta":
      return state.pendingId === action.id ? { ...state, streaming: state.streaming + action.text } : state;
    case "reply": {
      // Late replies for canceled or discarded requests are ignored.
      if (state.pendingId !== action.id) return state;
      const { id, reply, at, outcome, messageId } = action;
      const answer: AssistantTurn = { role: "assistant", id: replyId(id), reply, at, outcome, messageId };
      return {
        turns: insertAnswer(setStatus(state.turns, id, "sent"), id, answer),
        pendingId: null,
        streaming: "",
        problem: null,
      };
    }
    case "fail": {
      if (state.pendingId !== action.id) return state;
      const turns = setStatus(state.turns, action.id, action.unconfirmed ? "unconfirmed" : "failed");
      return {
        turns: keepPartial(turns, action.id, state.streaming, action.at),
        pendingId: null,
        streaming: "",
        problem: action.problem,
      };
    }
    case "recover": {
      const turn = state.turns.find((item) => item.id === action.id);
      // Ignored once the conversation was reset or the message is being sent again.
      if (turn?.role !== "user" || turn.status === "sent" || turn.status === "sending") return state;
      const { id, reply, at, outcome, messageId, helpful } = action;
      const turns = setStatus(state.turns, id, "sent").filter((item) => item.id !== replyId(id));
      const answer: AssistantTurn = { role: "assistant", id: replyId(id), reply, at, outcome, messageId, helpful };
      return { ...state, turns: insertAnswer(turns, id, answer), problem: null };
    }
    case "note": {
      const turn = state.turns.find((item) => item.id === action.id);
      if (turn?.role !== "user" || turn.status === "sending") return state;
      return { ...state, turns: setStatus(state.turns, action.id, action.status ?? turn.status, action.note) };
    }
    case "cancel": {
      if (!state.pendingId) return state;
      const canceled = setStatus(state.turns, state.pendingId, "canceled");
      const turns = keepPartial(canceled, state.pendingId, state.streaming, action.at);
      return { ...state, turns, pendingId: null, streaming: "" };
    }
    case "feedback":
      return {
        ...state,
        turns: state.turns.map((turn) =>
          turn.role === "assistant" && turn.messageId === action.messageId ? { ...turn, helpful: action.helpful } : turn,
        ),
      };
    case "problem":
      return { ...state, problem: action.problem };
    case "reset":
      return initialState;
  }
}
