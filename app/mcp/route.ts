import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { pageToMarkdown } from "@/lib/agent/markdown";
import { formatResults, searchSite } from "@/lib/agent/search";
import { AGENT_SITE } from "@/lib/agent/site";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Protocol-Version",
};

/** Public and read-only: every tool returns content that is already on the site. */
function createServer(origin: string) {
  const server = new McpServer({ name: AGENT_SITE.mcpName, version: AGENT_SITE.version });
  const annotations = { readOnlyHint: true, openWorldHint: false };

  server.registerTool(
    "search_site",
    {
      title: "Search the site",
      description: AGENT_SITE.description,
      inputSchema: {
        query: z.string().min(2).max(200).describe("Keywords"),
        limit: z.number().int().min(1).max(20).default(8),
      },
      annotations,
    },
    async ({ query, limit }) => ({
      content: [{ type: "text", text: formatResults(query, await searchSite(query, limit)) }],
    }),
  );

  server.registerTool(
    "read_page",
    {
      title: "Read a page",
      description: `Read one public page of ${AGENT_SITE.url} as Markdown.`,
      inputSchema: {
        path: z.string().max(300).describe("Page path or URL on this site, taken from search_site"),
      },
      annotations,
    },
    async ({ path }) => {
      const local = path.startsWith(AGENT_SITE.url)
        ? path.slice(AGENT_SITE.url.length) || "/"
        : path;
      const page = /^\/(?!\/)/.test(local)
        ? await pageToMarkdown(local, origin)
        : { status: 404, body: `Use a path that starts with / or a URL on ${AGENT_SITE.url}.` };
      return { content: [{ type: "text", text: page.body }], isError: page.status !== 200 };
    },
  );

  return server;
}

export async function POST(request: Request) {
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await createServer(new URL(request.url).origin).connect(transport);

  const response = await transport.handleRequest(request);
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(CORS)) headers.set(name, value);
  return new Response(response.body, { status: response.status, headers });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

export function GET() {
  return new Response("This MCP server accepts POST requests only.\n", {
    status: 405,
    headers: { ...CORS, Allow: "POST, OPTIONS" },
  });
}
