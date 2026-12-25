/** Sends stored requests to the CRM or ticket queue, retrying until it accepts them. */
import { createHmac } from "node:crypto";
import type { Handoff, Store } from "./store.ts";

export type Send = (handoff: Handoff, requestId: string) => Promise<void>;

export const MAX_ATTEMPTS = 8;

/** POSTs the handoff as JSON. The receiver should de-duplicate on Idempotency-Key. */
export function webhookSender(url: string, secret?: string): Send {
  return async (handoff, requestId) => {
    const body = JSON.stringify(handoff);
    const headers: Record<string, string> = { "Content-Type": "application/json", "Idempotency-Key": requestId };
    if (secret) headers["X-Zoiko-Signature"] = `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;
    const response = await fetch(url, { method: "POST", headers, body, redirect: "error", signal: AbortSignal.timeout(10_000) });
    if (!response.ok) throw new Error(`Webhook answered ${response.status}`);
  };
}

export function createDelivery(
  store: Store,
  send: Send,
  log: (event: Record<string, unknown>) => void,
  now: () => number = Date.now,
) {
  let running: Promise<void> | null = null;

  async function drain() {
    for (const { requestId, attempts, handoff } of store.due()) {
      try {
        await send(handoff, requestId);
        store.delivered(requestId);
        log({ event: "delivered", reference: handoff.reference, queue: handoff.queue });
      } catch (error) {
        const gaveUp = attempts + 1 >= MAX_ATTEMPTS;
        // 30s, 1m, 2m ... with jitter, so a recovering CRM isn't hit all at once.
        const retryAt = gaveUp ? null : now() + 30_000 * 2 ** attempts * (1 + Math.random() / 4);
        store.failed(requestId, retryAt);
        log({
          event: gaveUp ? "ALERT_delivery_failed" : "delivery_retry",
          reference: handoff.reference,
          error: error instanceof Error ? error.message : typeof error,
        });
      }
    }
  }

  /** Delivers everything that is due. Overlapping calls share one run. */
  return function deliver(): Promise<void> {
    running ??= drain().finally(() => (running = null));
    return running;
  };
}
