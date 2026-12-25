/**
 * Switches an operator can change while the service is running: the kill switch, each feature, and
 * the share of visitors who see the assistant. Read from a small JSON file, so no restart or deploy
 * is needed. Anything the file doesn't set keeps its environment default.
 */
import { readFileSync, statSync } from "node:fs";

export interface Controls {
  enabled: boolean;
  answers: boolean;
  consultations: boolean;
  /** Public support triage. */
  support: boolean;
  /** Signed-in support: handoff, sign-in and tickets. */
  portal: boolean;
  /** 0 to 100. */
  rolloutPercent: number;
}

const RECHECK_MS = 5_000;

export function parseControls(text: string, defaults: Controls): Controls {
  const value: unknown = JSON.parse(text);
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error("not an object");
  const result = { ...defaults };
  for (const [key, setting] of Object.entries(value)) {
    if (!Object.hasOwn(defaults, key)) throw new Error(`unknown setting "${key}"`);
    if (key === "rolloutPercent") {
      if (!Number.isInteger(setting) || (setting as number) < 0 || (setting as number) > 100) {
        throw new Error("rolloutPercent must be a whole number from 0 to 100");
      }
    } else if (typeof setting !== "boolean") throw new Error(`${key} must be true or false`);
    Object.assign(result, { [key]: setting });
  }
  return result;
}

/** A missing file means the defaults. A broken one keeps the last good settings and raises an alert. */
export function fileControls(
  path: string,
  defaults: Controls,
  log: (event: Record<string, unknown>) => void,
  now: () => number = Date.now,
): () => Controls {
  let current = defaults;
  let checkedAt = -Infinity;
  let seen = "";

  return () => {
    if (now() - checkedAt < RECHECK_MS) return current;
    checkedAt = now();
    let text = "";
    try {
      // Size guards against pointing this at something large by mistake.
      if (statSync(path).size > 4096) throw new Error("file is too large");
      text = readFileSync(path, "utf8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") text = "{}";
      else text = `unreadable: ${(error as Error).message}`;
    }
    if (text === seen) return current;
    seen = text;
    try {
      current = parseControls(text.replace(/^\uFEFF/, ""), defaults);
      log({ event: "controls_changed", ...current });
    } catch (error) {
      log({ event: "ALERT_controls_invalid", error: (error as Error).message });
    }
    return current;
  };
}
