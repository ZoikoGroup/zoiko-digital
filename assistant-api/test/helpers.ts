import { randomUUID } from "node:crypto";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after } from "node:test";
import { API_PREFIX, type StreamEvent } from "../../shared/assistant/catalog.ts";
import { createApp, type AppOptions } from "../src/app.ts";
import { loadConfig, type ServerConfig } from "../src/config.ts";

export const ORIGIN = "http://localhost:3000";

export async function listen(server: Server): Promise<string> {
  after(() => {
    server.closeAllConnections();
    server.close();
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

export async function start(overrides: Partial<ServerConfig> = {}, options: AppOptions = {}) {
  const clock = { now: 1_000_000 };
  const app = createApp({ ...loadConfig({ INTAKE_ENABLED: "false" }), ...overrides }, { now: () => clock.now, ...options });
  const base = await listen(createServer(app.handle));
  const headers = { Origin: ORIGIN, "Content-Type": "application/json", "X-Assistant-Client": "web" };

  async function openSession() {
    const res = await fetch(`${base}${API_PREFIX}/sessions`, { method: "POST", headers, body: "{}" });
    const setCookie = res.headers.get("set-cookie") ?? "";
    const { sessionId } = (await res.json()) as { sessionId: string };
    return { res, sessionId, cookie: setCookie.split(";")[0], setCookie };
  }

  type Session = { sessionId: string; cookie: string };

  function post(session: Session, body: object | string, init: { resource?: string; signal?: AbortSignal } = {}) {
    return fetch(`${base}${API_PREFIX}/sessions/${session.sessionId}/${init.resource ?? "messages"}`, {
      method: "POST",
      headers: { ...headers, Cookie: session.cookie },
      body: typeof body === "string" ? body : JSON.stringify(body),
      signal: init.signal,
    });
  }

  return { base, clock, headers, openSession, post };
}

export const message = (input: object) => ({ clientMessageId: randomUUID(), locale: "en-US", configVersion: "test", ...input });

export async function events(res: Response): Promise<StreamEvent[]> {
  return (await res.text())
    .split("\n\n")
    .filter(Boolean)
    .map((frame) => JSON.parse(frame.replace(/^data: /, "")) as StreamEvent);
}

export async function final(res: Response) {
  const last = (await events(res)).at(-1);
  if (last?.type !== "final") throw new Error(`no final event: ${JSON.stringify(last)}`);
  return last;
}
