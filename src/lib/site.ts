import { education, profile, projects } from "@/data/portfolio";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || profile.siteUrl;
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** Adds the base path to a file in /public. */
export const asset = (path: string) => `${base}${path}`;
export const build = { id: process.env.NEXT_PUBLIC_BUILD_ID || "local", date: process.env.NEXT_PUBLIC_BUILD_DATE || "" };

export const personJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person", "@id": `${siteUrl}/#person`, name: profile.name, url: siteUrl, jobTitle: profile.title, description: profile.description,
      worksFor: { "@type": "Organization", name: profile.company },
      address: { "@type": "PostalAddress", addressLocality: "Atlanta", addressRegion: "GA", addressCountry: "US" },
      alumniOf: education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.school })),
      knowsAbout: ["Agentic AI", "LLM evaluation", "Distributed systems", "Data engineering", "Software architecture"],
      sameAs: [profile.linkedin, profile.github],
    },
    { "@type": "WebSite", "@id": `${siteUrl}/#website`, url: siteUrl, name: profile.name, author: { "@id": `${siteUrl}/#person` } },
  ],
};
export function projectJsonLd(slug: string) {
  const p = projects.find((x) => x.slug === slug);
  return p && { "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, description: p.outcome, url: `${siteUrl}/projects/${p.slug}/`, author: { "@type": "Person", name: profile.name, url: siteUrl }, keywords: p.tags.join(", ") };
}
