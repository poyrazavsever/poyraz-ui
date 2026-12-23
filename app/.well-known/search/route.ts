import { formatResults, searchSite } from "@/lib/agent/search";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";

  return new Response(formatResults(query, await searchSite(query)), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Accept-Query": "text/plain",
      "Access-Control-Allow-Origin": "*",
      "X-Robots-Tag": "noindex",
    },
  });
}
