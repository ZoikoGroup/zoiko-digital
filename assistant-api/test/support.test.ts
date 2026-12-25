/** WF-04 acceptance tests S01 to S06 and S08. S07 (accessibility) is covered in the browser. */
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { describe, it } from "node:test";
import { API_PREFIX, type ConfigResponse } from "../../shared/assistant/catalog.ts";
import { SUPPORT_NOTICE_VERSION, type PortalUser, type PublicStatus, type TicketReceipt } from "../../shared/assistant/support.ts";
import { createIdentityStandIn, type UserId } from "../e2e/idp-stand-in.ts";
import { loadConfig } from "../src/config.ts";
import { createDelivery } from "../src/delivery.ts";
import { createStore } from "../src/store.ts";
import { findGuides, loadGuides, type GuideRecord } from "../src/support/guides.ts";
import { createHandoffs, HANDOFF_TTL_MS } from "../src/support/handoffs.ts";
import { createIdentityProvider, parseOrganizations, type IdentityProvider } from "../src/support/identity.ts";
import { createStatusSource } from "../src/support/status.ts";
import { final, listen, message, ORIGIN, start } from "./helpers.ts";

const SUPPORT = "/api/v1/support";
const PORTAL = "http://localhost:3000/support-portal";
const REDIRECT = "http://localhost:8787/api/v1/support/auth/callback";

async function provider(options: Parameters<typeof createIdentityStandIn>[1] = {}) {
  let issuer = "";
  issuer = await listen(createIdentityStandIn(() => issuer, options));
  return createIdentityProvider({
    issuer,
    clientId: "portal",
    redirectUri: REDIRECT,
    organizationsClaim: "organizations",
  });
}

/** A browser-like cookie jar for one visitor. */
function jar() {
  const cookies = new Map<string, string>();
  return {
    take(res: Response) {
      for (const line of res.headers.getSetCookie()) {
        const [name, value] = line.split(";")[0].split("=");
        if (value) cookies.set(name, value);
        else cookies.delete(name);
      }
      return res;
    },
    header: () => [...cookies].map(([name, value]) => `${name}=${value}`).join("; "),
    get: (name: string) => cookies.get(name),
    set: (name: string, value: string) => cookies.set(name, value),
  };
}

async function setup(identity?: IdentityProvider, now?: { value: number }) {
  const clock = now ?? { value: Date.now() };
  const tickets = createStore(":memory:", randomBytes(32), () => clock.value);
  const handoffs = createHandoffs(() => clock.value);
  const logged: Record<string, unknown>[] = [];
  const server = await start(
    {},
    {
      now: () => clock.value,
      log: (event) => logged.push(event),
      support: { status: createStatusSource({ feedUrl: null, pageUrl: null, maxAgeMs: 1 }), guides: [] },
      portal: { identity: identity ?? (await provider()), handoffs, tickets, portalUrl: PORTAL },
    },
  );
  const { base, headers } = server;

  function client(browser = jar()) {
    let csrf = "";
    const call = async (method: string, path: string, body?: object, extra: Record<string, string> = {}) =>
      browser.take(
        await fetch(`${base}${path}`, {
          method,
          redirect: "manual",
          headers: { ...headers, Cookie: browser.header(), "X-CSRF-Token": csrf, ...extra },
          body: body === undefined ? undefined : JSON.stringify(body),
        }),
      );

    /** Follows the whole redirect dance, choosing a user at the stand-in provider. */
    async function signIn(user: UserId) {
      const toProvider = await call("GET", `${SUPPORT}/auth/login`);
      const authorize = new URL(toProvider.headers.get("location")!);
      authorize.searchParams.set("as", user);
      const back = new URL((await fetch(authorize, { redirect: "manual" })).headers.get("location")!);
      const done = await call("GET", back.pathname + back.search);
      const me = await call("GET", `${SUPPORT}/me`);
      const account = me.ok ? ((await me.json()) as PortalUser) : null;
      csrf = account?.csrfToken ?? "";
      return { location: done.headers.get("location")!, account, authorize, back };
    }

    const submit = (changes: object = {}, key: string = randomUUID()) =>
      call(
        "POST",
        `${SUPPORT}/tickets`,
        {
          organizationId: "org-a",
          serviceId: "web_app",
          impactHint: "some",
          summary: "Checkout page errors",
          includeExcerpts: true,
          draftVersion: 0,
          ...changes,
        },
        { "Idempotency-Key": key },
      );

    return { browser, call, signIn, submit };
  }

  /** A public chat visitor who approves a summary for the portal. */
  async function handoff(browser = jar(), changes: object = {}) {
    const session = await server.openSession();
    const sent = message({ text: "our checkout fails, password: hunter2" });
    await final(await server.post(session, sent));
    const res = await fetch(`${base}${API_PREFIX}/sessions/${session.sessionId}/support-handoffs`, {
      method: "POST",
      headers: { ...headers, Cookie: session.cookie },
      body: JSON.stringify({
        serviceId: "web_app",
        symptom: "not_working",
        impactHint: "some",
        symptomSummary: "Checkout fails. api_key=abc123",
        selectedExcerptIds: [sent.clientMessageId],
        noticeVersion: SUPPORT_NOTICE_VERSION,
        ...changes,
      }),
    });
    return { res: browser.take(res), browser };
  }

  return { ...server, clock, tickets, logged, client, handoff };
}

describe("S01: the public boundary", () => {
  it("gives an unauthenticated or public-chat visitor nothing", async () => {
    const api = await setup();
    const visitor = api.client();
    const session = await api.openSession();
    visitor.browser.set("zsp", session.cookie.split("=")[1]); // a public chat token is not a sign-in
    for (const [method, path] of [["GET", "/me"], ["GET", "/requests/ZS-0000000000"], ["POST", "/tickets"], ["POST", "/handoffs/redeem"]]) {
      const res = await visitor.call(method, `${SUPPORT}${path}`, method === "POST" ? {} : undefined);
      assert.equal(res.status, 401, `${method} ${path}`);
    }
  });

  it("keeps one client's organization and tickets from another", async () => {
    const api = await setup();
    const alex = api.client();
    const sam = api.client();
    await alex.signIn("alex");
    await sam.signIn("sam");

    assert.equal((await alex.submit({ organizationId: "org-b" })).status, 403);
    const key = randomUUID();
    const receipt = (await (await alex.submit({}, key)).json()) as TicketReceipt;
    assert.equal((await alex.call("GET", `${SUPPORT}/requests/${receipt.reference}`)).status, 200);
    const other = await sam.call("GET", `${SUPPORT}/requests/${receipt.reference}`);
    const missing = await sam.call("GET", `${SUPPORT}/requests/ZS-0000000000`);
    assert.equal(other.status, 404);
    assert.deepEqual(await other.json(), await missing.json(), "indistinguishable from not existing");
    // Reusing Alex's key gives Sam a new request of Sam's own, never Alex's receipt.
    const own = (await (await sam.submit({ organizationId: "org-b" }, key)).json()) as TicketReceipt;
    assert.notEqual(own.reference, receipt.reference);
  });
});

describe("S02: status integrity", () => {
  const NOW = Date.parse("2026-12-25T12:00:00Z");
  const feed = (observedAt: string) => ({
    observedAt,
    services: { web_app: "outage", cloud_it: "operational" },
    incidents: [
      { id: "i1", title: "Sign-in errors", services: ["web_app"], updatedAt: observedAt, url: "https://status.example.test/i1" },
      { id: "i2", title: "Elsewhere", services: ["cloud_it"], updatedAt: observedAt, url: "https://evil.test/x" },
    ],
  });
  const read = (body: unknown, service: "web_app" | "cloud_it" | "other" = "web_app") =>
    createStatusSource(
      { feedUrl: "https://feed.test", pageUrl: "https://status.example.test", maxAgeMs: 600_000 },
      () => NOW,
      async () => (body instanceof Error ? Promise.reject(body) : new Response(JSON.stringify(body))),
    )(service);

  it("labels current, stale and missing feeds differently and invents nothing", async () => {
    const current = await read(feed("2026-12-25T11:55:00Z"));
    assert.deepEqual([current.freshness, current.state, current.incidents.length], ["current", "outage", 1]);
    const stale = await read(feed("2026-12-25T09:00:00Z"));
    assert.deepEqual([stale.freshness, stale.state, stale.incidents], ["stale", "unknown", []]);
    for (const broken of [new Error("down"), {}, "text", feed("2027-01-01T00:00:00Z")]) {
      const status: PublicStatus = await read(broken);
      assert.deepEqual([status.freshness, status.state], ["unavailable", "unknown"]);
    }
    assert.equal((await read(feed("2026-12-25T11:55:00Z"), "other")).state, "unknown", "unlisted is not operational");
    assert.equal((await read(feed("2026-12-25T11:55:00Z"), "cloud_it")).incidents[0].url, undefined, "foreign link dropped");
    assert.doesNotMatch(JSON.stringify(current), /eta|resolved by/i);
  });
});

describe("S03: guidance", () => {
  const guide: GuideRecord = {
    id: "g", title: "Reload", steps: ["Reload"], reviewedOn: "2026-01-01", reviewBy: "2026-12-31",
    services: ["web_app"], symptoms: ["not_working"], approved: true,
  };
  const NOW = Date.parse("2026-12-25");

  it("shows only approved, in-date guides for that problem, never for accounts or security", () => {
    const find = (records: GuideRecord[], symptom: "not_working" | "security" | "account" = "not_working") =>
      findGuides(records, "web_app", symptom, NOW).length;
    assert.equal(find([guide]), 1);
    assert.equal(find([{ ...guide, approved: false }]), 0);
    assert.equal(find([{ ...guide, reviewBy: "2026-12-24" }]), 0);
    assert.equal(find([{ ...guide, services: ["cloud_it"] }]), 0);
    assert.equal(find([{ ...guide, symptoms: ["security"] }], "security"), 0);
    assert.equal(find([{ ...guide, symptoms: ["account"] }], "account"), 0);
    assert.ok(loadGuides().every((g) => !g.approved), "nothing ships as approved without Support's sign-off");
  });
});

describe("S04: the secure transition", () => {
  it("carries the redacted summary to the same browser after sign-in, with nothing in any URL", async () => {
    const api = await setup();
    const visitor = api.client();
    const { res } = await api.handoff(visitor.browser);
    assert.equal(res.status, 201);
    assert.deepEqual(Object.keys((await res.json()) as object), ["expiresAt"]);
    assert.match(res.headers.get("set-cookie")!, /zsh=.*HttpOnly.*SameSite=Lax/);

    const { location, authorize, back, account } = await visitor.signIn("alex");
    assert.equal(location, PORTAL);
    assert.equal(account!.organizations[0].name, "Acme Ltd");
    assert.equal(authorize.searchParams.get("code_challenge_method"), "S256");
    assert.doesNotMatch(authorize.href + back.href, /Checkout|hunter2|zsh|org-a/);
    const summary = await (await visitor.call("POST", `${SUPPORT}/handoffs/redeem`, {})).text();
    assert.match(summary, /Checkout fails/);
    assert.doesNotMatch(summary, /hunter2|abc123/);
  });

  it("rejects another browser, another person, tampering, expiry and reuse", async () => {
    const api = await setup();
    const alex = api.client();
    await api.handoff(alex.browser);
    const redeem = (who: ReturnType<typeof api.client>) => who.call("POST", `${SUPPORT}/handoffs/redeem`, {});

    const otherBrowser = api.client();
    await otherBrowser.signIn("alex");
    assert.equal((await redeem(otherBrowser)).status, 404);

    await alex.signIn("alex");
    const good = alex.browser.get("zsh")!;
    alex.browser.set("zsh", `${good}x`);
    assert.equal((await redeem(alex)).status, 404);
    alex.browser.set("zsh", good);
    assert.equal((await redeem(alex)).status, 200);

    const sam = api.client();
    sam.browser.set("zsh", good); // a copied cookie, after it was bound to Alex
    await sam.signIn("sam");
    assert.equal((await redeem(sam)).status, 404);

    assert.equal((await alex.submit({ draftVersion: 1 })).status, 201);
    assert.equal((await redeem(alex)).status, 404, "used once");

    const late = api.client();
    await api.handoff(late.browser);
    api.clock.value += HANDOFF_TTL_MS + 1;
    await late.signIn("alex");
    assert.equal((await redeem(late)).status, 404);
    assert.equal((await late.submit({ draftVersion: 1 })).status, 409);
  });

  it("refuses forged callbacks, bad tokens, open redirects and cross-site writes", async () => {
    const api = await setup();
    const visitor = api.client();
    // No sign-in in progress, and a return address that must be ignored.
    const forged = await visitor.call("GET", `${SUPPORT}/auth/callback?code=x&state=y&returnTo=https://evil.test`);
    assert.equal(forged.headers.get("location"), `${PORTAL}?signin=failed`);
    const login = await visitor.call("GET", `${SUPPORT}/auth/login?returnTo=https://evil.test`);
    assert.doesNotMatch(login.headers.get("location")!, /evil/);
    const wrongState = await visitor.call("GET", `${SUPPORT}/auth/callback?code=x&state=not-mine`);
    assert.equal(wrongState.headers.get("location"), `${PORTAL}?signin=failed`);

    await visitor.signIn("alex");
    assert.equal((await visitor.call("POST", `${SUPPORT}/tickets`, {}, { Origin: "https://evil.test" })).status, 403);
    assert.equal((await visitor.call("POST", `${SUPPORT}/tickets`, {}, { "X-CSRF-Token": "guess" })).status, 403);
    assert.equal(api.tickets.list().length, 0);

    for (const flaw of [{ badSignature: true }, { badNonce: true }]) {
      const broken = await setup(await provider(flaw));
      const result = await broken.client().signIn("alex");
      assert.equal(result.location, `${PORTAL}?signin=failed`, JSON.stringify(flaw));
      assert.equal(result.account, null);
    }
  });

  it("rotates the session on sign-in and ends it on sign-out or idleness", async () => {
    const api = await setup();
    const visitor = api.client();
    await visitor.signIn("alex");
    const first = visitor.browser.get("zsp")!;
    await visitor.signIn("alex");
    assert.notEqual(visitor.browser.get("zsp"), first);
    const stale = api.client();
    stale.browser.set("zsp", first);
    assert.equal((await stale.call("GET", `${SUPPORT}/me`)).status, 401);
    api.clock.value += 31 * 60_000;
    assert.equal((await visitor.call("GET", `${SUPPORT}/me`)).status, 401);
    await visitor.signIn("alex");
    assert.equal((await visitor.call("POST", `${SUPPORT}/auth/logout`, {})).status, 204);
    assert.equal((await visitor.call("GET", `${SUPPORT}/me`)).status, 401);
  });
});

describe("S05 and S06: durability and failure", () => {
  it("creates one ticket however often it is sent, and delivers it despite an outage", async () => {
    const api = await setup();
    const alex = api.client();
    await alex.signIn("alex");
    const key = randomUUID();
    const [a, b] = await Promise.all([alex.submit({}, key), alex.submit({}, key)]);
    assert.deepEqual([a.status, b.status].sort(), [200, 201]);
    assert.equal((await alex.submit({ summary: "different" }, key)).status, 409);
    assert.equal((await alex.submit({ summary: "  " })).status, 422);
    assert.equal(api.tickets.list().length, 1);

    let up = false;
    const deliver = createDelivery(api.tickets, async () => {
      if (!up) throw new Error("ticketing down");
    }, () => {}, () => api.clock.value);
    await deliver();
    assert.equal(api.tickets.list()[0].status, "pending");
    up = true;
    api.clock.value += 60_000;
    await deliver();
    assert.equal(api.tickets.list()[0].status, "delivered");
  });

  it("offers a way out when the identity provider is down, and can be switched off", async () => {
    const down = createIdentityProvider({ issuer: "http://127.0.0.1:1", clientId: "x", redirectUri: REDIRECT, organizationsClaim: "o" });
    const api = await setup(down);
    const res = await api.client().call("GET", `${SUPPORT}/auth/login`);
    assert.equal(res.headers.get("location"), `${PORTAL}?signin=unavailable`);

    const off = await start();
    assert.equal((await fetch(`${off.base}${SUPPORT}/me`, { headers: off.headers })).status, 404);
    const config = (await (await fetch(`${off.base}${API_PREFIX}/config`)).json()) as ConfigResponse;
    assert.deepEqual([config.supportEnabled, config.portalEnabled], [false, false]);
  });

  it("stays off unless switched on deliberately and completely", () => {
    const base = { OIDC_ISSUER: "https://id.test", OIDC_CLIENT_ID: "x", OIDC_REDIRECT_URI: "https://x.test/cb", SUPPORT_PORTAL_URL: "https://x.test/p" };
    assert.equal(loadConfig(base).portal, null);
    assert.throws(() => loadConfig({ SUPPORT_PORTAL_ENABLED: "true" }), /OIDC_ISSUER/);
    const production = { ...base, NODE_ENV: "production", ALLOWED_ORIGINS: ORIGIN, SUPPORT_PORTAL_ENABLED: "true" };
    assert.throws(() => loadConfig(production), /SUPPORT_WEBHOOK_URL/);
    assert.throws(
      () => loadConfig({ ...production, SUPPORT_WEBHOOK_URL: "http://t.test", INTAKE_ENCRYPTION_KEY: "k" }),
      /https/,
    );
  });

  it("ignores organization claims it doesn't understand", () => {
    assert.deepEqual(parseOrganizations("org-a"), []);
    assert.deepEqual(parseOrganizations([1, null, {}, "org-a", { id: "b", name: "B" }]), [
      { id: "org-a", name: "org-a" },
      { id: "b", name: "B" },
    ]);
  });
});

describe("S08: privacy", () => {
  it("logs no summaries, names or secrets, and keeps the security route out of the chat", async () => {
    const api = await setup();
    const alex = api.client();
    await api.handoff(alex.browser);
    await alex.signIn("alex");
    await alex.submit({ draftVersion: 1 });
    assert.doesNotMatch(JSON.stringify(api.logged), /Checkout|Alex|Acme|hunter2|abc123|org-a/);
    assert.equal((await api.handoff(jar(), { symptom: "security" })).res.status, 400);
    assert.equal((await api.handoff(jar(), { extra: 1 })).res.status, 400);
    assert.equal((await api.handoff(jar(), { selectedExcerptIds: [randomUUID()] })).res.status, 422);
    assert.equal((await api.handoff(jar(), { noticeVersion: "old" })).res.status, 409);
    const stored = api.tickets.read(api.tickets.list()[0].reference)!;
    assert.equal(stored.excerpts.length, 1);
    assert.doesNotMatch(JSON.stringify(stored), /hunter2|abc123/);
  });
});
