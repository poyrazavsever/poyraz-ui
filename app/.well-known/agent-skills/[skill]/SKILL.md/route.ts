import { AGENT_SKILLS } from "@/lib/agent/site";
import { findSkill, renderSkill } from "@/lib/agent/skills";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return AGENT_SKILLS.map((skill) => ({ skill: skill.name }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ skill: string }> }) {
  const skill = findSkill((await params).skill);
  if (!skill) return new Response("Not found\n", { status: 404 });

  return new Response(renderSkill(skill), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
