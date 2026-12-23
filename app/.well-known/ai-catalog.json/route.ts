import { AGENT_SITE, AGENT_SKILLS } from "@/lib/agent/site";

export const dynamic = "force-static";

export function GET() {
  const host = AGENT_SITE.host;
  return new Response(
    JSON.stringify({
      specVersion: "0.9",
      host: { displayName: AGENT_SITE.name, identifier: `did:web:${host}` },
      entries: [
        {
          identifier: `urn:air:${host}:content:mcp`,
          displayName: `${AGENT_SITE.name} content server`,
          type: "application/mcp-server-card+json",
          url: `${AGENT_SITE.url}/mcp/server-card`,
          representativeQueries: AGENT_SITE.exampleQueries,
        },
        ...AGENT_SKILLS.map((skill) => ({
          identifier: `urn:air:${host}:${skill.name}:skill`,
          displayName: skill.name,
          description: skill.description,
          type: "text/markdown",
          url: `${AGENT_SITE.url}/.well-known/agent-skills/${skill.name}/SKILL.md`,
          representativeQueries: AGENT_SITE.exampleQueries,
        })),
      ],
    }),
    {
      headers: {
        "Content-Type": "application/ai-catalog+json",
        "Access-Control-Allow-Origin": "*",
      },
    },
  );
}
