import { AGENT_SITE } from "@/lib/agent/site";

export const dynamic = "force-static";

/** The docs are open source, so search engines and AI tools may both use them. */
export function GET() {
  return new Response(
    [
      "User-agent: *",
      "Content-Signal: search=yes, ai-input=yes, ai-train=yes",
      "Allow: /",
      "",
      `Sitemap: ${AGENT_SITE.url}/sitemap.xml`,
      "",
    ].join("\n"),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
