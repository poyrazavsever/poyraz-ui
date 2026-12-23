import { AGENT_SITE } from "@/lib/agent/site";

export const dynamic = "force-static";

export function GET() {
  const doc = [{ href: `${AGENT_SITE.url}/llms.txt`, type: "text/plain" }];
  return new Response(
    JSON.stringify({
      linkset: [
        { anchor: `${AGENT_SITE.url}/.well-known/search`, "service-doc": doc },
        {
          anchor: `${AGENT_SITE.url}/mcp`,
          "service-doc": doc,
          "service-desc": [
            { href: `${AGENT_SITE.url}/mcp/server-card`, type: "application/mcp-server-card+json" },
          ],
        },
      ],
    }),
    {
      headers: {
        "Content-Type":
          'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"',
        "Access-Control-Allow-Origin": "*",
      },
    },
  );
}
