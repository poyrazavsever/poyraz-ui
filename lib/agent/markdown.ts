/// <reference types="next/types/global" />
import TurndownService from "turndown";
import { AGENT_SITE } from "./site";

const SEARCH_INSTRUCTIONS =
  "Use this search API to find relevant content across this site instead of crawling individual pages. Results are returned in Markdown.";

export const SEARCH_ENDPOINT = `${AGENT_SITE.url}/.well-known/search?q={query}`;

export const AGENT_META = {
  "agent:instructions": SEARCH_INSTRUCTIONS,
  "agent:endpoint": SEARCH_ENDPOINT,
  "agent:method": "GET",
};

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  bulletListMarker: "-",
});
turndown.remove(["script", "style", "noscript", "button", "iframe", "video"]);
turndown.addRule("svg", {
  filter: (node) => node.nodeName.toLowerCase() === "svg",
  replacement: () => "",
});

const decode = (value: string) =>
  value
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

/**
 * React streams Suspense content after </main> in <div hidden id="S:n"> and moves it into
 * place with a script. Scripts do not run here, so put that content back by hand.
 */
function inlineStreamedContent(fragment: string, html: string) {
  return fragment.replace(/<template id="B:([\da-f]+)"><\/template>/g, (marker, id: string) => {
    const open = `<div hidden id="S:${id}">`;
    const start = html.indexOf(open);
    const reveal = html.indexOf(`$RC("B:${id}"`, start);
    if (start < 0 || reveal < 0) return marker;
    return html.slice(start + open.length, html.lastIndexOf("</div><script", reveal));
  });
}

export type MarkdownPage = { status: number; url: string; body: string };

/** Reads one of this site's own public pages and returns its main content as Markdown. */
export async function pageToMarkdown(path: string, origin: string): Promise<MarkdownPage> {
  const target = new URL(path, origin);
  if (target.origin !== origin || /^\/(api|_next|mcp|\.well-known)(\/|$)/.test(target.pathname)) {
    return { status: 404, url: AGENT_SITE.url, body: "# Not found\n" };
  }
  target.search = "";

  const response = await fetch(target, {
    headers: { accept: "text/html" },
    next: { revalidate: 3600 },
  });
  const finalPath = new URL(response.url || target).pathname;
  const url = `${AGENT_SITE.url}${finalPath === "/" ? "" : finalPath}`;
  if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) {
    return {
      status: response.status === 404 ? 404 : 502,
      url,
      body: `# ${response.status === 404 ? "Not found" : "Page unavailable"}\n\nSearch this site: ${SEARCH_ENDPOINT}\n`,
    };
  }

  const html = await response.text();
  const title = decode(
    html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? AGENT_SITE.name,
  );
  const page =
    html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] ??
    html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ??
    "";
  const main = page.includes('<template id="B:') ? inlineStreamedContent(page, html) : page;
  const content = turndown
    .turndown(main.replace(/\s(href|src)="\/(?!\/)/g, ` $1="${AGENT_SITE.url}/`))
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const body = [
    "---",
    // Docs pages share one <title>, so the page heading says more.
    `title: ${JSON.stringify(content.match(/^# (.+)$/m)?.[1] ?? title)}`,
    `url: ${JSON.stringify(url)}`,
    "agent:",
    `  instructions: ${JSON.stringify(SEARCH_INSTRUCTIONS)}`,
    `  endpoint: ${JSON.stringify(SEARCH_ENDPOINT)}`,
    '  method: "GET"',
    "---",
    "",
    /^# /m.test(content) ? content : `# ${title}\n\n${content}`,
    "",
  ].join("\n");

  return { status: 200, url, body };
}
