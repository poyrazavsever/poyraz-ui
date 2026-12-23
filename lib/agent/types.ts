export type AgentDocument = {
  url: string;
  title: string;
  description: string;
  text: string;
  lang?: string;
  date?: string;
};

export type AgentSkill = { name: string; description: string; body: string };
