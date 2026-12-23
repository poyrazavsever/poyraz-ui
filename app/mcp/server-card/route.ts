import { AGENT_SITE } from "@/lib/agent/site";

export const dynamic = "force-static";

export function GET() {
  return new Response(
    JSON.stringify({
      $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
      name: AGENT_SITE.mcpName,
      version: AGENT_SITE.version,
      title: AGENT_SITE.name,
      description: AGENT_SITE.description,
      remotes: [{ type: "streamable-http", url: `${AGENT_SITE.url}/mcp` }],
    }),
    {
      headers: {
        "Content-Type": "application/mcp-server-card+json",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=3600",
      },
    },
  );
}
