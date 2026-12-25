import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SOURCES } from "../../shared/assistant/catalog.ts";
import { chunkText, extractText } from "../src/extract.ts";
import { createRetriever, loadKnowledge } from "../src/knowledge.ts";
import cases from "../eval/cases.json" with { type: "json" };

describe("page extraction", () => {
  it("keeps content and drops controls and sections marked as illustrative", () => {
    const html =
      "<header>Menu</header><main><h2>Real</h2><p>Kept &amp; decoded</p><form>Name</form>" +
      "<h2>Figures</h2><p>Illustrative only: $5,600</p></main>";
    assert.deepEqual(extractText(html), ["Real\nKept & decoded"]);
    assert.equal(chunkText(["x".repeat(100)]).length, 1);
  });
});

describe("knowledge base", () => {
  const knowledge = loadKnowledge();
  const search = createRetriever(knowledge);

  it("covers every approved source and nothing else", () => {
    assert.deepEqual([...new Set(knowledge.chunks.map((chunk) => chunk.sourceId))].sort(), Object.keys(SOURCES).sort());
    assert.ok(knowledge.chunks.every((chunk) => !/illustrative/i.test(chunk.text)));
  });

  for (const testCase of cases.filter((c) => c.expectSource)) {
    it(`finds the right page for: ${testCase.question}`, () => {
      const found = search(testCase.question).map((passage) => passage.sourceId);
      assert.ok(testCase.expectSource!.some((id) => found.includes(id as keyof typeof SOURCES)), found.join(", "));
    });
  }
});
