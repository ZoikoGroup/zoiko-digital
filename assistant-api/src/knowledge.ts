import { readFileSync } from "node:fs";
import type { Knowledge } from "./retrieval.ts";

export { createRetriever, tokenize, type Chunk, type Knowledge, type Passage } from "./retrieval.ts";

export function loadKnowledge(url = new URL("../knowledge/site.json", import.meta.url)): Knowledge {
  return JSON.parse(readFileSync(url, "utf8")) as Knowledge;
}
