import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { SHOW_PENDING } from "@/lib/visibility";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  // Preview builds (with unverified content) must never be indexed.
  if (SHOW_PENDING) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${site.url}/sitemap.xml` };
}
