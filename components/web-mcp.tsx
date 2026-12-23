"use client";

import { useEffect } from "react";

type ToolHost = { registerTool: (tool: object, options?: { signal: AbortSignal }) => unknown };

const description = "Search this site. Returns matching pages with links, as Markdown.";
const inputSchema = {
  type: "object",
  properties: { query: { type: "string", description: "Keywords" } },
  required: ["query"],
};

async function execute({ query }: { query: string }) {
  const response = await fetch(`/.well-known/search?q=${encodeURIComponent(query)}`);
  return { content: [{ type: "text", text: await response.text() }] };
}

/** Offers site search to browsers that support WebMCP. Does nothing elsewhere. */
export function WebMcp() {
  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    const { toolManager } = window as unknown as { toolManager?: ToolHost };
    const { modelContext } = document as unknown as { modelContext?: ToolHost };
    const annotations = { readOnlyHint: true };

    try {
      const registration = toolManager
        ? toolManager.registerTool(
            {
              name: "search_site",
              annotations,
              naturalLanguageProperties: {
                description,
                inputSchema,
                outputSchema: { type: "object" },
              },
              execute,
            },
            options,
          )
        : modelContext?.registerTool(
            { name: "search_site", description, inputSchema, annotations, execute },
            options,
          );
      void Promise.resolve(registration).catch(() => {});
    } catch {
      // Experimental browser API: the page must keep working without it.
    }

    return () => controller.abort();
  }, []);

  return null;
}
