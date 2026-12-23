import { createHash } from "node:crypto";
import { AGENT_SKILLS } from "./site";
import type { AgentSkill } from "./types";

export const renderSkill = (skill: AgentSkill) =>
  `---\nname: ${skill.name}\ndescription: ${JSON.stringify(skill.description)}\n---\n\n${skill.body}`;

export const findSkill = (name: string) => AGENT_SKILLS.find((skill) => skill.name === name);

export const skillDigest = (skill: AgentSkill) =>
  `sha256:${createHash("sha256").update(renderSkill(skill), "utf8").digest("hex")}`;
