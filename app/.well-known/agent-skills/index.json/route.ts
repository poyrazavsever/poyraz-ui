import { AGENT_SKILLS } from "@/lib/agent/site";
import { skillDigest } from "@/lib/agent/skills";

export const dynamic = "force-static";

export function GET() {
  return Response.json(
    {
      $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
      skills: AGENT_SKILLS.map((skill) => ({
        name: skill.name,
        type: "skill-md",
        description: skill.description,
        url: `/.well-known/agent-skills/${skill.name}/SKILL.md`,
        digest: skillDigest(skill),
      })),
    },
    { headers: { "Access-Control-Allow-Origin": "*" } },
  );
}
