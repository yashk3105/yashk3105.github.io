import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { projects } from "@/content/projects";
import { visible } from "@/lib/visibility";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${site.url}/`, lastModified: now, changeFrequency: "monthly", priority: 1 },
    ...visible(projects).map((p) => ({
      url: `${site.url}/projects/${p.slug}/`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
