/** In-memory BM25 search over the approved passages. */
import { readFileSync } from "node:fs";
import { SOURCES, type SourceId } from "../../shared/assistant/catalog.ts";

export interface Chunk {
  sourceId: SourceId;
  version: string;
  text: string;
}

export interface Knowledge {
  generatedAt: string;
  chunks: Chunk[];
}

export interface Passage extends Chunk {
  title: string;
}

const STOPWORDS = new Set(
  ("a about an and any are as at be been but by can could do does for from get give had has have help how i if in into is it its " +
    "just me more my need no not of on one or our out please should so some tell than that the their them then there these they " +
    "this to us want was we what when where which who why will with would you your zoiko digital").split(" "),
);

export function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? [])
    .filter((word) => word.length > 1 && !STOPWORDS.has(word))
    // Light stemming so singular, plural and "-ing" forms match each other.
    .map((word) => word.replace(/(?<=.{3})ies$/, "y").replace(/(?<=.{3})(ing|ers|er|es|s|e)$/, ""));
}

export function createRetriever(knowledge: Knowledge) {
  // Passages from pages that are no longer approved are dropped, even if the file is stale.
  const documents = knowledge.chunks
    .filter((chunk) => Object.hasOwn(SOURCES, chunk.sourceId))
    .map((chunk) => {
      const { title } = SOURCES[chunk.sourceId];
      // The title counts three times so a page about the topic outranks a passing mention.
      const tokens = tokenize(`${title} ${title} ${title} ${chunk.text}`);
      const counts = new Map<string, number>();
      for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1);
      return { passage: { ...chunk, title } satisfies Passage, counts, length: tokens.length };
    });

  const averageLength = documents.reduce((sum, d) => sum + d.length, 0) / Math.max(documents.length, 1);
  const frequency = new Map<string, number>();
  for (const { counts } of documents) {
    for (const token of counts.keys()) frequency.set(token, (frequency.get(token) ?? 0) + 1);
  }

  return function search(query: string, limit = 6, perSource = 3): Passage[] {
    const terms = [...new Set(tokenize(query))];
    const scored = documents.map(({ passage, counts, length }) => {
      let score = 0;
      for (const term of terms) {
        const count = counts.get(term);
        if (!count) continue;
        const df = frequency.get(term)!;
        const idf = Math.log(1 + (documents.length - df + 0.5) / (df + 0.5));
        score += idf * ((count * 2.2) / (count + 1.2 * (0.25 + 0.75 * (length / averageLength))));
      }
      return { passage, score };
    });

    const taken = new Map<SourceId, number>();
    const results: Passage[] = [];
    for (const { passage, score } of scored.sort((a, b) => b.score - a.score)) {
      if (score <= 0 || results.length >= limit) break;
      const used = taken.get(passage.sourceId) ?? 0;
      if (used >= perSource) continue;
      taken.set(passage.sourceId, used + 1);
      results.push(passage);
    }
    return results;
  };
}

export function loadKnowledge(url = new URL("../knowledge/site.json", import.meta.url)): Knowledge {
  return JSON.parse(readFileSync(url, "utf8")) as Knowledge;
}
