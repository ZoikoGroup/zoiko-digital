// Local stand-in for a CRM webhook: records what it receives.
import { createServer } from "node:http";
import { appendFileSync, writeFileSync } from "node:fs";
writeFileSync("crm.log", "");
createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  if (req.method === "POST") appendFileSync("crm.log", body + "\n");
  res.end("ok");
}).listen(8799);
