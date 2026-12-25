/** Plain-text extraction from the statically exported pages. */

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

const decode = (text: string) =>
  text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
    if (entity[0] !== "#") return ENTITIES[entity.toLowerCase()] ?? match;
    const code = entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    return String.fromCodePoint(code);
  });

/** Returns the page body split into sections, one per heading. */
export function extractText(html: string): string[] {
  const start = html.indexOf("<main");
  const end = html.lastIndexOf("</main>");
  if (start < 0 || end < 0) return [];

  const body = html
    .slice(start, end)
    // Navigation, forms and controls are not content.
    .replace(/<(script|style|svg|form|nav|button|select|noscript)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<h[1-3]\b/gi, "\u0001$&")
    .replace(/<\/(p|div|li|h[1-6]|tr|section|ul|ol)>|<br\s*\/?>/gi, "\n")
    .replace(/<\/(span|a|strong|em|td|th)>/gi, " ")
    .replace(/<[^>]+>/g, "");

  return (
    decode(body)
      .split("\u0001")
      .map((section) =>
        section
          .split("\n")
          .map((line) => line.replace(/\s+/g, " ").trim())
          .filter(Boolean)
          .join("\n"),
      )
      // Sections the site itself labels as unsourced must never be quoted as fact.
      .filter((section) => section && !/illustrative/i.test(section))
  );
}

/** Merges sections into passages of roughly `size` characters. */
export function chunkText(sections: string[], size = 900): string[] {
  const chunks: string[] = [];
  let current = "";
  const flush = () => {
    if (current.length >= 80) chunks.push(current);
    current = "";
  };
  for (const section of sections) {
    for (const line of section.split("\n")) {
      if (current && current.length + line.length > size) flush();
      current += current ? `\n${line}` : line;
    }
    if (current.length >= size / 2) flush();
  }
  flush();
  return chunks;
}
