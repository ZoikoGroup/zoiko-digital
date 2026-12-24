/**
 * Turns the built website into the assistant's knowledge base.
 * Run `npm run build` first, then `npm run assistant:knowledge`, and review the diff before committing:
 * whatever lands in knowledge/site.json is what the assistant may say.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { SERVICE_PILLARS, SOURCES, type SourceId } from "../../shared/assistant/catalog.ts";
import { chunkText, extractText } from "../src/extract.ts";
import type { Knowledge } from "../src/knowledge.ts";

const root = fileURLToPath(new URL("../../", import.meta.url));

const knowledge: Knowledge = { generatedAt: new Date().toISOString().slice(0, 10), chunks: [] };

for (const [sourceId, source] of Object.entries(SOURCES) as [SourceId, (typeof SOURCES)[SourceId]][]) {
  let chunks: string[];
  if (sourceId === "overview") {
    chunks = [
      `Zoiko Digital organizes its services into six service pillars: ${SERVICE_PILLARS.join("; ")}. ` +
        "See the Services & Solutions page for what each covers.",
    ];
  } else {
    const file = source.path === "/" ? "index" : source.path.slice(1);
    chunks = chunkText(extractText(readFileSync(`${root}out/${file}.html`, "utf8")));
  }
  if (chunks.length === 0) throw new Error(`No text extracted for ${sourceId}`);

  const version = createHash("sha256").update(chunks.join("\n")).digest("hex").slice(0, 12);
  for (const text of chunks) knowledge.chunks.push({ sourceId, version, text });
}

writeFileSync(`${root}assistant-api/knowledge/site.json`, `${JSON.stringify(knowledge, null, 1)}\n`);
console.log(`Wrote ${knowledge.chunks.length} passages from ${Object.keys(SOURCES).length} approved sources.`);
