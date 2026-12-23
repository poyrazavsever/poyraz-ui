import { AGENT_SITE, CATALOG_ITEMS, GUIDE_PAGES } from "@/lib/agent/site";

export const dynamic = "force-static";

/** Built from the docs catalog, so new components show up here without extra work. */
export function GET() {
  const { url, name, summary } = AGENT_SITE;
  const sections = [...new Set(CATALOG_ITEMS.map((item) => item.section))];

  const body = `# ${name}

> ${summary}

- npm package: \`poyraz-ui\`, with imports from \`poyraz-ui/atoms\`, \`poyraz-ui/molecules\` and \`poyraz-ui/organisms\`
- Styles: \`@import "poyraz-ui/preset.css";\` with Tailwind CSS v4
- Source registry: ${url}/r/{name}.json, for the shadcn CLI
- [Source code](https://github.com/poyrazavsever/poyraz-ui), MIT license

## Guides

${GUIDE_PAGES.map(([path, title, text]) => `- [${title}](${url}${path}): ${text}`).join("\n")}

${sections
  .map(
    (section) =>
      `## ${section}\n\n${CATALOG_ITEMS.filter((item) => item.section === section)
        .map((item) => `- [${item.title}](${url}${item.href}): ${item.description}`)
        .join("\n")}`,
  )
  .join("\n\n")}

## For agents

- Search the docs: ${url}/.well-known/search?q={query}
- Read any page as Markdown: request its normal URL with the header \`Accept: text/markdown\`
- [MCP server card](${url}/mcp/server-card): read-only \`search_site\` and \`read_page\` tools at ${url}/mcp, no sign-in
- [Agent skills](${url}/.well-known/agent-skills/index.json)
`;

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
