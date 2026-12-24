import { createServer } from "node:http";
import { createApp } from "./app.ts";
import { loadConfig } from "./config.ts";
import { createDelivery, webhookSender } from "./delivery.ts";
import { createIntake } from "./intake.ts";
import { createRetriever, loadKnowledge } from "./knowledge.ts";
import { createAnthropicModel } from "./model.ts";
import { createStore } from "./store.ts";

const config = loadConfig();
const answerer = config.answers
  ? { model: createAnthropicModel(config.answers), search: createRetriever(loadKnowledge()) }
  : undefined;
const log = (event: Record<string, unknown>) => console.log(JSON.stringify(event));

const { intake, storage } = config;
const store = storage ? createStore(storage.databasePath, storage.encryptionKey()) : undefined;
const deliver = store && intake?.webhook ? createDelivery(store, webhookSender(intake.webhook.url, intake.webhook.secret), log) : undefined;
const app = createApp(config, {
  answerer,
  log,
  intake: store && intake ? createIntake(store) : undefined,
  reviews: store,
  onReceived: () => void deliver?.(),
});
const server = createServer(app.handle);

server.requestTimeout = 15_000;
server.headersTimeout = 10_000;
setInterval(app.sweep, 60_000).unref();
if (deliver) setInterval(() => void deliver(), 5_000).unref();
if (store && storage?.retentionDays) {
  const purge = () => {
    const before = Date.now() - storage.retentionDays! * 86_400_000;
    store.purge(before);
    store.purgeFeedback(before);
  };
  purge();
  setInterval(purge, 60 * 60_000).unref();
}

server.listen(config.port, () => {
  const answers = config.answers ? `${config.answers.model}, effort ${config.answers.effort}` : "off (no model credentials)";
  const requests = !intake ? "off" : intake.webhook ? "stored and sent to the webhook" : "stored locally only, not delivered";
  console.log(`Consultation requests: ${requests}`);
  console.log(`Assistant API listening on port ${config.port} (enabled: ${config.enabled}, AI answers: ${answers})`);
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    server.closeIdleConnections();
  });
}
