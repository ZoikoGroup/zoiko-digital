// Stand-in model for browser testing: real retrieval and server code, canned slow "generation".
// Run: node assistant-api/e2e/stand-in.ts   (port 8787; saved records are readable on 8798)
import { createServer } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";
import { createApp } from "../src/app.ts";
import { loadConfig } from "../src/config.ts";
import { createIntake } from "../src/intake.ts";
import { createRetriever, loadKnowledge } from "../src/knowledge.ts";
import type { AnswerModel } from "../src/model.ts";
import { createStore } from "../src/store.ts";
import { createHandoffs } from "../src/support/handoffs.ts";
import { createIdentityProvider } from "../src/support/identity.ts";
import { createStatusSource } from "../src/support/status.ts";
import { createIdentityStandIn } from "./idp-stand-in.ts";

const model: AnswerModel = async ({ question, passages }, handlers, signal) => {
  const slow = question.includes("slow");
  const text =
    "[Stand-in answer] Managed IT hands day-to-day technology care to a specialist provider. " +
    "It covers monitoring, helpdesk support, security and backups. The aim is to prevent problems before they happen.";
  handlers.onCitation(0);
  for (const word of text.split(/(?<= )/)) {
    await sleep(slow ? 250 : Number(process.env.STAND_IN_WORD_MS ?? 60), undefined, { signal });
    handlers.onText(word);
  }
  return { text, citedPassages: [0, passages.length - 1], complete: true, usage: { inputTokens: 0, outputTokens: 0 } };
};
const store = createStore(":memory:", Buffer.alloc(32, 7));
// Existing-client support with a made-up identity provider, status feed and approved guide.
const issuer = "http://localhost:8797";
createIdentityStandIn(() => issuer).listen(8797);
const tickets = createStore(":memory:", Buffer.alloc(32, 9));
const feed = () => ({
  observedAt: new Date().toISOString(),
  services: { web_app: "degraded", cloud_it: "operational" },
  incidents: [{ id: "i1", title: "[Stand-in] Slow page loads", services: ["web_app"], updatedAt: new Date().toISOString() }],
});
// Settings come from the environment, so load tests can switch TRUST_PROXY on.
const app = createApp(loadConfig(), {
  answerer: { model, search: createRetriever(loadKnowledge()) },
  reviews: store,
  transcribe: async (audio) => (audio.length > 0 ? "Do you offer managed IT services?" : ""),
  intake: createIntake(store),
  support: {
    status: createStatusSource(
      { feedUrl: "http://feed.invalid", pageUrl: null, maxAgeMs: 600_000 },
      Date.now,
      async () => new Response(JSON.stringify(feed())),
    ),
    guides: [
      {
        id: "test-guide",
        title: "[Stand-in] Reload and try again",
        services: ["web_app"],
        symptoms: ["not_working"],
        steps: ["Reload the page.", "Try another browser."],
        reviewedOn: "2026-12-25",
        reviewBy: "2999-01-01",
        approved: true,
      },
    ],
  },
  portal: {
    identity: createIdentityProvider({
      issuer,
      clientId: "portal",
      redirectUri: "http://localhost:8787/api/v1/support/auth/callback",
      organizationsClaim: "organizations",
    }),
    handoffs: createHandoffs(),
    tickets,
    portalUrl: "http://localhost:3000/support-portal",
  },
});
// Test-only window into what was saved.
createServer((_req, res) => res.end(JSON.stringify({ feedback: store.listFeedback(), requests: store.list(), tickets: tickets.list().map((t) => tickets.read(t.reference)) }))).listen(8798);
createServer(app.handle).listen(8787);
