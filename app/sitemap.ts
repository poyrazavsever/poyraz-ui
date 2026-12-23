import type { MetadataRoute } from "next";
import { AGENT_SITE, listAgentDocuments } from "@/lib/agent/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [{ url: AGENT_SITE.url }, ...(await listAgentDocuments()).map(({ url }) => ({ url }))];
}
