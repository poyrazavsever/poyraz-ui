import { NextResponse, type NextRequest } from "next/server";
import { AGENT_LINK_HEADER, AGENT_PATH_HEADER, prefersMarkdown } from "./lib/agent/negotiate";

export default function proxy(request: NextRequest) {
  // Agents that ask for `Accept: text/markdown` get the same page as Markdown.
  if (request.method === "GET" && prefersMarkdown(request.headers.get("accept"))) {
    const headers = new Headers(request.headers);
    headers.set(AGENT_PATH_HEADER, request.nextUrl.pathname);
    return NextResponse.rewrite(new URL("/api/agent/markdown", request.url), {
      request: { headers },
    });
  }

  const response = NextResponse.next();
  response.headers.append("Link", AGENT_LINK_HEADER);
  response.headers.append("Vary", "Accept");
  return response;
}

export const config = {
  // Match pages, but skip API routes, internals and files such as `/r/button.json`.
  matcher: ["/((?!api|mcp|_next|_vercel|.*\\..*).*)"],
};
