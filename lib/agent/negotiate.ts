/** Carries the requested page path from the proxy to the Markdown route. */
export const AGENT_PATH_HEADER = "x-agent-path";

/** Lets agents discover machine-readable resources from any page. */
export const AGENT_LINK_HEADER = [
  '</.well-known/api-catalog>; rel="api-catalog"',
  '</.well-known/ai-catalog.json>; rel="ai-catalog"',
  '</llms.txt>; rel="describedby"; type="text/plain"',
].join(", ");

/** True when the client explicitly prefers Markdown over HTML. HTML wins ties. */
export function prefersMarkdown(accept: string | null) {
  if (!accept?.toLowerCase().includes("text/markdown")) return false;

  const ranges = new Map<string, number>();
  for (const part of accept.toLowerCase().split(",")) {
    const [type, ...params] = part.split(";").map((value) => value.trim());
    const q = params.find((param) => param.startsWith("q="));
    const weight = q ? Number(q.slice(2)) : 1;
    if (type && !ranges.has(type)) {
      ranges.set(type, Number.isFinite(weight) ? weight : 0);
    }
  }

  const html = ranges.get("text/html") ?? ranges.get("text/*") ?? ranges.get("*/*") ?? 0;
  return (ranges.get("text/markdown") ?? 0) > html;
}
