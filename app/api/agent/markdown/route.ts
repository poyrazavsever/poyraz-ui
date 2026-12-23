import { pageToMarkdown } from "@/lib/agent/markdown";
import { AGENT_LINK_HEADER, AGENT_PATH_HEADER } from "@/lib/agent/negotiate";

export async function GET(request: Request) {
  const path = request.headers.get(AGENT_PATH_HEADER) ?? "/";
  const page = await pageToMarkdown(path, new URL(request.url).origin);

  return new Response(page.body, {
    status: page.status,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Location": page.url,
      Link: AGENT_LINK_HEADER,
      Vary: "Accept",
      "X-Robots-Tag": "noindex",
    },
  });
}
