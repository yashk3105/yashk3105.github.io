import { links, site } from "@/data/site";
import { education } from "@/content/profile";
import { projects } from "@/content/projects";
import { visible } from "@/lib/visibility";

export function personJsonLd() {
  const sameAs = links
    .filter((l) => (l.id === "github" || l.id === "linkedin") && l.href)
    .map((l) => l.href as string);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${site.url}/#person`,
        name: site.name,
        url: site.url,
        jobTitle: site.title,
        worksFor: { "@type": "Organization", name: site.organization },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Atlanta",
          addressRegion: "GA",
          addressCountry: "US",
        },
        alumniOf: visible(education).map((e) => ({
          "@type": "CollegeOrUniversity",
          name: e.school,
        })),
        knowsAbout: [
          "Agentic AI",
          "Generative AI",
          "Software architecture",
          "Data engineering",
          "Backend API design",
          "Cloud engineering",
          "Healthcare data",
        ],
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: site.url,
        name: site.name,
        author: { "@id": `${site.url}/#person` },
      },
    ],
  };
}

export function caseStudyJsonLd(slug: string) {
  const p = projects.find((x) => x.slug === slug);
  if (!p) return null;
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: p.title,
    description: p.tagline,
    url: `${site.url}/projects/${p.slug}/`,
    author: { "@type": "Person", name: site.name, url: site.url },
    keywords: p.stack.filter((s) => s.status !== "pending").map((s) => s.name).join(", "),
  };
}
