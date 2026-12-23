import docsCatalog from "@/src/docs-registry.json";
import type { AgentDocument, AgentSkill } from "./types";

const url = "https://ui.poyrazavsever.com";

/** Everything site-specific about agent access lives here. */
export const AGENT_SITE = {
  url,
  host: "ui.poyrazavsever.com",
  name: "Poyraz UI",
  mcpName: "com.poyrazavsever.ui/docs",
  version: "1.0.0",
  description: "Search and read the Poyraz UI component docs.",
  summary:
    "Poyraz UI is a React component system built with Tailwind CSS v4 and Radix UI. Install it as the poyraz-ui npm package, or copy component source from its shadcn-compatible registry.",
  exampleQueries: [
    "how do I add a data table with Poyraz UI",
    "which props does the Poyraz UI button have",
  ],
};

export const GUIDE_PAGES = [
  ["/docs", "Introduction", "What Poyraz UI is and how the docs are organised."],
  ["/docs/installation", "Installation", "Install the npm package or set up the source registry."],
  ["/docs/theme", "Theme and tokens", "Semantic colours, radius, dark mode and theme tokens."],
  ["/docs/motion", "Motion", "Animation tokens and reduced-motion behaviour."],
  ["/docs/migration", "V2 to V3 migration", "Move a project from Poyraz UI v2 to v3."],
  ["/docs/troubleshooting", "Troubleshooting", "Fixes for common setup problems."],
  ["/docs/releases", "V3 release", "What changed in version 3."],
  ["/docs/blocks", "Block catalog", "Ready-made page sections."],
  ["/docs/templates", "Templates", "Dashboard, auth, hero and pricing examples."],
] as const;

export const CATALOG_ITEMS = docsCatalog.items;

/** Every public docs page once: guides first, then components and blocks. */
export async function listAgentDocuments(): Promise<AgentDocument[]> {
  const documents = [
    ...GUIDE_PAGES.map(([path, title, description]) => ({
      url: `${url}${path}`,
      title,
      description,
      text: "",
    })),
    ...CATALOG_ITEMS.map((item) => ({
      url: `${url}${item.href}`,
      title: item.title,
      description: item.description,
      text: `${item.name} ${item.section} ${item.meta.category}`,
    })),
  ];

  return [...new Map(documents.map((document) => [document.url, document])).values()];
}

export const AGENT_SKILLS: AgentSkill[] = [
  {
    name: "use-poyraz-ui",
    description:
      "Install and use Poyraz UI components in a React or Next.js project. Use when a project depends on poyraz-ui, or when someone asks to build an interface with Poyraz UI.",
    body: `# Use Poyraz UI

1. Check the setup steps at ${url}/docs/installation. There are two ways to use it: the \`poyraz-ui\` npm package, or component source copied from the registry.
2. With the package, import from \`poyraz-ui/atoms\`, \`poyraz-ui/molecules\` or \`poyraz-ui/organisms\`, and add \`@import "poyraz-ui/preset.css";\` to the global stylesheet. It needs Tailwind CSS v4.
3. With the registry, each item is at ${url}/r/{name}.json and installs with the shadcn CLI.
4. Before you write a component, find its page with ${url}/.well-known/search?q={query} and read it with the header \`Accept: text/markdown\`. MCP clients can use \`search_site\` and \`read_page\` at ${url}/mcp. No sign-in is needed.

Prefer a component's own variants and the semantic colour tokens over custom CSS. Keep labels, dialog titles and focus styles. Do not guess prop names: read the component's page first.
`,
  },
];
