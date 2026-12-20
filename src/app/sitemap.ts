import type { MetadataRoute } from "next";
import { projects } from "@/data/portfolio";
import { siteUrl } from "@/lib/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...projects.map((p) => `/projects/${p.slug}/`)].map((path) => ({ url: siteUrl + path, lastModified: new Date(), changeFrequency: "monthly", priority: path === "/" ? 1 : 0.8 }));
}
