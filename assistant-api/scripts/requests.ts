/**
 * Operator view of stored consultation requests.
 *   npm run assistant:requests                 list, for reconciliation with the CRM
 *   npm run assistant:requests -- show ZD-...  print one request (contains personal data)
 *   npm run assistant:requests -- delete ZD-.. erase one (withdrawal or erasure request)
 *   npm run assistant:requests -- requeue      retry deliveries that gave up
 *   npm run assistant:requests -- feedback     ratings and reported answers, for quality review
 */
import { loadConfig } from "../src/config.ts";
import { createStore } from "../src/store.ts";

const config = loadConfig();
if (!config.storage) throw new Error("Storage is not configured: set INTAKE_ENCRYPTION_KEY.");
const store = createStore(config.storage.databasePath, config.storage.encryptionKey());

const [command = "list", reference = ""] = process.argv.slice(2);
if (command === "list") {
  const requests = store.list();
  console.table(requests);
  console.log(`${requests.length} requests, ${requests.filter((r) => r.status !== "delivered").length} not yet delivered.`);
} else if (command === "show") console.log(store.read(reference) ?? "Not found.");
else if (command === "delete") console.log(store.remove(reference) ? "Deleted." : "Not found.");
else if (command === "requeue") console.log(`Requeued ${store.requeueFailed()}.`);
else if (command === "feedback") console.log(store.listFeedback());
else console.error(`Unknown command: ${command}`);
store.close();
