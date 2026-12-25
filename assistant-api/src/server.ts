import { createServer } from "node:http";
import { createApp } from "./app.ts";
import { loadConfig } from "./config.ts";
import { fileControls } from "./controls.ts";
import { createDelivery, webhookSender } from "./delivery.ts";
import { createIntake } from "./intake.ts";
import { createRetriever, loadKnowledge } from "./knowledge.ts";
import { createModel } from "./provider.ts";
import { createStore } from "./store.ts";
import { createGroqTranscriber } from "./groq.ts";
import { loadGuides } from "./support/guides.ts";
import { createHandoffs } from "./support/handoffs.ts";
import { createIdentityProvider } from "./support/identity.ts";
import { createStatusSource } from "./support/status.ts";

const config = loadConfig();
const answerer = config.answers
  ? { model: createModel(config.answers), search: createRetriever(loadKnowledge()) }
  : undefined;
const log = (event: Record<string, unknown>) => console.log(JSON.stringify(event));

const { intake, storage } = config;
const store = storage ? createStore(storage.databasePath, storage.encryptionKey()) : undefined;
const deliver = store && intake?.webhook ? createDelivery(store, webhookSender(intake.webhook.url, intake.webhook.secret), log) : undefined;
const controlDefaults = {
  enabled: config.enabled,
  answers: true,
  consultations: true,
  support: true,
  portal: true,
  rolloutPercent: config.rolloutPercent,
};

// Tickets have their own database beside the consultation requests, with the same key.
const tickets = config.portal && storage ? createStore(`${storage.databasePath}.tickets`, storage.encryptionKey()) : undefined;
const deliverTickets =
  tickets && config.portal?.webhook
    ? createDelivery(tickets, webhookSender(config.portal.webhook.url, config.portal.webhook.secret), log)
    : undefined;
const app = createApp(config, {
  answerer,
  transcribe: config.voice && config.answers?.provider === "groq" ? createGroqTranscriber(config.answers) : undefined,
  log,
  support: { status: createStatusSource(config.support), guides: loadGuides() },
  portal:
    config.portal && tickets
      ? {
          identity: createIdentityProvider(config.portal),
          handoffs: createHandoffs(),
          tickets,
          portalUrl: config.portal.portalUrl,
          onReceived: () => void deliverTickets?.(),
        }
      : undefined,
  controls: config.controlFile ? fileControls(config.controlFile, controlDefaults, log) : undefined,
  backlog: store && (() => {
    const requests = [...store.list(), ...(tickets?.list() ?? [])];
    const count = (status: string) => requests.filter((request) => request.status === status).length;
    return { pending: count("pending"), failed: count("failed") };
  }),
  intake: store && intake ? createIntake(store) : undefined,
  reviews: store,
  onReceived: () => void deliver?.(),
});
const server = createServer(app.handle);

server.requestTimeout = 15_000;
server.headersTimeout = 10_000;
server.maxConnections = 2_000;
setInterval(app.sweep, 60_000).unref();
if (deliver) setInterval(() => void deliver(), 5_000).unref();
if (deliverTickets) setInterval(() => void deliverTickets(), 5_000).unref();
if (store && storage?.retentionDays) {
  const purge = () => {
    const before = Date.now() - storage.retentionDays! * 86_400_000;
    store.purge(before);
    store.purgeFeedback(before);
    tickets?.purge(before);
  };
  purge();
  setInterval(purge, 60 * 60_000).unref();
}

server.listen(config.port, () => {
  const answers = config.answers ? `${config.answers.model}, effort ${config.answers.effort}` : "off (no model credentials)";
  const requests = !intake ? "off" : intake.webhook ? "stored and sent to the webhook" : "stored locally only, not delivered";
  console.log(`Consultation requests: ${requests}`);
  console.log(`Support portal: ${config.portal ? `on (sign-in via ${config.portal.issuer})` : "off"}`);
  console.log(`Assistant API listening on port ${config.port} (enabled: ${config.enabled}, AI answers: ${answers})`);
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    server.closeIdleConnections();
  });
}
