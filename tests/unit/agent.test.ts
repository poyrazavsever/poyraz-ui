import { afterEach, describe, expect, it, vi } from "vitest";
import { pageToMarkdown } from "@/lib/agent/markdown";
import { prefersMarkdown } from "@/lib/agent/negotiate";
import { formatResults, searchSite } from "@/lib/agent/search";
import { AGENT_SITE, AGENT_SKILLS, listAgentDocuments } from "@/lib/agent/site";
import { findSkill, renderSkill, skillDigest } from "@/lib/agent/skills";

describe("prefersMarkdown", () => {
  it.each([
    ["text/markdown", true],
    ["text/markdown, text/html;q=0.8", true],
    ["text/html, text/markdown;q=0.9", false],
    ["text/html, text/markdown", false],
    ["text/html, text/markdown;q=0", false],
    ["text/html,application/xhtml+xml,*/*;q=0.8", false],
    ["*/*", false],
    [null, false],
  ])("%s -> %s", (accept, expected) => {
    expect(prefersMarkdown(accept)).toBe(expected);
  });
});

describe("searchSite", () => {
  it("puts a title match first", async () => {
    const [first] = await searchSite("data table");
    expect(first?.url).toBe(`${AGENT_SITE.url}/docs/organisms/data-table`);
  });

  it("returns nothing for an empty or unknown query", async () => {
    expect(await searchSite("")).toEqual([]);
    expect(await searchSite("zzzzqqqq")).toEqual([]);
    expect(formatResults("zzzzqqqq", [])).toContain("No results");
  });

  it("respects the limit and lists each page once", async () => {
    expect(await searchSite("poyraz", 3)).toHaveLength(3);
    const urls = (await listAgentDocuments()).map(({ url }) => url);
    expect(new Set(urls).size).toBe(urls.length);
  });
});

describe("pageToMarkdown", () => {
  const origin = "https://example.test";
  const respond = (body: string, status = 200) =>
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(body, { status, headers: { "content-type": "text/html" } })),
    );

  afterEach(() => vi.unstubAllGlobals());

  it("returns the main content with absolute links and no scripts", async () => {
    respond(
      '<title>Site</title><nav>Menu</nav><main><h1>Button</h1><a href="/docs">Docs</a><script>alert(1)</script></main>',
    );
    const page = await pageToMarkdown("/docs/atoms/button", origin);
    expect(page.status).toBe(200);
    expect(page.body).toContain('title: "Button"');
    expect(page.body).toContain(`[Docs](${AGENT_SITE.url}/docs)`);
    expect(page.body).not.toMatch(/Menu|alert/);
  });

  it("puts streamed content back in place", async () => {
    respond(
      '<main><template id="B:0"></template></main><div hidden id="S:0"><h1>Late</h1></div><script>$RC("B:0","S:0")</script>',
    );
    expect((await pageToMarkdown("/docs", origin)).body).toContain("# Late");
  });

  it("keeps a missing page missing", async () => {
    respond("<main>Not here</main>", 404);
    expect((await pageToMarkdown("/nope", origin)).status).toBe(404);
  });

  it("never fetches another host or an internal route", async () => {
    respond("<main>secret</main>");
    for (const path of ["//evil.test/", "https://evil.test/", "/api/agent/markdown", "/mcp"]) {
      expect((await pageToMarkdown(path, origin)).status).toBe(404);
    }
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("agent skills", () => {
  it("have valid names and a stable digest", () => {
    for (const skill of AGENT_SKILLS) {
      expect(skill.name).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(renderSkill(skill)).toContain(`name: ${skill.name}`);
      expect(skillDigest(skill)).toMatch(/^sha256:[0-9a-f]{64}$/);
      expect(findSkill(skill.name)).toBe(skill);
    }
  });
});
