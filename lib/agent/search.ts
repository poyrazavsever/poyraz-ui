import { listAgentDocuments } from "./site";
import type { AgentDocument } from "./types";

const fold = (value: string) =>
  value
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export type SearchResult = Pick<AgentDocument, "url" | "title" | "description" | "lang" | "date">;

export async function searchSite(query: string, limit = 10): Promise<SearchResult[]> {
  const terms = [
    ...new Set(
      fold(query.slice(0, 200))
        .split(/[^\p{L}\p{N}.+#]+/u)
        .filter((term) => term.length > 1),
    ),
  ];
  if (terms.length === 0) return [];

  return (await listAgentDocuments())
    .map((document) => {
      const title = fold(document.title);
      const description = fold(document.description);
      const text = fold(document.text);
      const score = terms.reduce(
        (total, term) =>
          total +
          (title.includes(term) ? 6 : 0) +
          (description.includes(term) ? 3 : 0) +
          (text.includes(term) ? 1 : 0),
        0,
      );
      return { document, score };
    })
    .filter(({ score }) => score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, limit)
    .map(({ document: { url, title, description, lang, date } }) => ({
      url,
      title,
      description,
      lang,
      date,
    }));
}

export function formatResults(query: string, results: SearchResult[]) {
  const heading = `# Search results\n\nQuery: ${query.replace(/\s+/g, " ").slice(0, 200) || "(empty)"}\n`;
  if (results.length === 0) return `${heading}\nNo results. Try fewer or different keywords.\n`;

  return `${heading}\n${results
    .map(
      (result, index) =>
        `${index + 1}. [${result.title}](${result.url})${result.lang ? ` (${result.lang})` : ""}${result.date ? `, ${result.date}` : ""}\n   ${result.description.replace(/\s+/g, " ").slice(0, 300)}`,
    )
    .join("\n")}\n`;
}
