/**
 * Load test: many visitors each asking three questions and sending one request.
 *
 * Run it against the stand-in model, never production, in two terminals:
 *   TRUST_PROXY=true node assistant-api/e2e/stand-in.ts
 *   USERS=100 node assistant-api/scripts/load.ts
 * TRUST_PROXY lets each simulated visitor have its own address, as they would behind the proxy.
 * Model time is simulated, so this measures the service's own overhead and limits, not the model.
 */
import { randomUUID } from "node:crypto";
import { API_PREFIX } from "../../shared/assistant/catalog.ts";
import { EMPTY_CONSULTATION, NOTICE_VERSION } from "../../shared/assistant/consultation.ts";

const BASE = process.env.TARGET ?? "http://localhost:8787";
const USERS = Number(process.env.USERS ?? 50);
/** Visitors arrive over this long rather than all in the same instant. */
const RAMP_MS = Number(process.env.RAMP_MS ?? 10_000);
const THINK_MS = 2_000;

const timings: Record<string, number[]> = { acknowledged: [], "first text": [], "final answer": [], "request receipt": [] };
const statuses = new Map<string, number>();
const note = (key: string) => statuses.set(key, (statuses.get(key) ?? 0) + 1);
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function visitor(index: number) {
  await sleep(Math.random() * RAMP_MS);
  const headers: Record<string, string> = {
    Origin: "http://localhost:3000",
    "Content-Type": "application/json",
    "X-Assistant-Client": "web",
    "X-Forwarded-For": `10.${(index >> 16) & 255}.${(index >> 8) & 255}.${index & 255}`,
  };
  const post = (path: string, body: object, extra: Record<string, string> = {}) =>
    fetch(`${BASE}${API_PREFIX}${path}`, { method: "POST", headers: { ...headers, ...extra }, body: JSON.stringify(body) });

  const opened = await post("/sessions", {});
  if (!opened.ok) return note(`session ${opened.status}`);
  headers.Cookie = opened.headers.get("set-cookie")!.split(";")[0];
  const { sessionId } = (await opened.json()) as { sessionId: string };

  for (let turn = 0; turn < 3; turn++) {
    const started = performance.now();
    const response = await post(`/sessions/${sessionId}/messages`, {
      clientMessageId: randomUUID(),
      text: "What do managed IT services include?",
      locale: "en-US",
      configVersion: "load",
    });
    if (!response.ok || !response.body) {
      note(`message ${response.status}`);
      await response.body?.cancel();
    } else {
      const seen = new Set<string>();
      const decoder = new TextDecoder();
      let buffer = "";
      const reader = response.body.getReader();
      for (let part = await reader.read(); !part.done; part = await reader.read()) {
        buffer += decoder.decode(part.value, { stream: true });
        for (const [type, name] of [["accepted", "acknowledged"], ["delta", "first text"], ["final", "final answer"]]) {
          if (!seen.has(type) && buffer.includes(`"type":"${type}"`)) {
            seen.add(type);
            timings[name].push(performance.now() - started);
          }
        }
      }
      // "fixed" here means the daily answer budget was spent: raise it for the test.
      const outcome = /"type":"final".*"outcome":"(\w+)"/.exec(buffer)?.[1];
      note(outcome ? `message ${outcome}` : "message without answer");
    }
    await sleep(Math.random() * THINK_MS);
  }

  const started = performance.now();
  const receipt = await post(
    `/sessions/${sessionId}/consultations`,
    {
      consultation: { ...EMPTY_CONSULTATION, kind: "contact", details: "Load test", name: "Load", email: "load@example.test" },
      noticeVersion: NOTICE_VERSION,
    },
    { "Idempotency-Key": randomUUID() },
  );
  await receipt.text();
  timings["request receipt"].push(performance.now() - started);
  note(`request ${receipt.status}`);
}

const startedAt = Date.now();
const outcomes = await Promise.allSettled(Array.from({ length: USERS }, (_, index) => visitor(index + 1)));
const crashed = outcomes.filter((outcome) => outcome.status === "rejected").length;

const at = (values: number[], share: number) => values[Math.min(Math.floor(values.length * share), values.length - 1)];
console.log(`${USERS} visitors in ${((Date.now() - startedAt) / 1000).toFixed(0)}s, ${crashed} connection failures`);
console.table(
  Object.fromEntries(
    Object.entries(timings).map(([name, values]) => {
      values.sort((a, b) => a - b);
      const ms = (share: number) => (values.length ? Math.round(at(values, share)) : null);
      return [name, { samples: values.length, "p50 ms": ms(0.5), "p95 ms": ms(0.95), "max ms": ms(1) }];
    }),
  ),
);
console.table(Object.fromEntries(statuses));
