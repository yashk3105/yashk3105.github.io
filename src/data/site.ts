import type { SocialLink } from "@/types/content";

/**
 * Central identity + link configuration.
 * Replace `null` hrefs once the real values are confirmed. Any link left as `null`
 * is automatically hidden (no dead buttons, no fake URLs).
 */
export const site = {
  name: "Yash Khairnar",
  shortName: "Yash",
  initials: "YK",
  title: "Technical Lead | AI Engineer | Forward Deployed Engineer",
  shortTitle: "Technical Lead | AI Engineer | Forward Deployed Engineer",
  titleLine: "Technical Lead | AI Engineer | Forward Deployed Engineer",
  organization: "IBM",
  domains: ["Healthcare", "Agentic AI", "Finance"],
  location: "Atlanta, GA",
  locationLong: "Atlanta, Georgia, USA",
  /** Canonical production URL (no trailing slash). Set via NEXT_PUBLIC_SITE_URL. */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://yashk3105.github.io").replace(/\/$/, ""),
  description:
    "Yash Khairnar is a Technical Lead, AI Engineer and Forward Deployed Engineer at IBM in Atlanta, building production-grade AI applications, enterprise data workflows and reliable backend systems.",
  heroStatement:
    "I engineer intelligent systems that turn complex enterprise problems into reliable, scalable software.",
  heroSupport:
    "Production-grade AI applications, enterprise data platforms and the backend architecture that holds them together, designed for auditability, safety and measurable outcomes.",
  keywords: [
    "Healthcare",
    "Finance",
    "Agentic AI",
    "Clinical data",
    "System design",
    "Data platforms",
    "Backend APIs",
    "Cloud automation",
    "Technical leadership",
  ],
  /** Headshot base path under /public (…-320.webp / …-640.webp), or null for the monogram. */
  headshot: "/images/yash" as string | null,
  /** IBM start date (provided in brief). Used to compute tenure. */
  currentRoleStart: "2023-11",
  /** First professional role (résumé), used for total years of experience. */
  careerStart: "2021-06",
};

export const links: SocialLink[] = [
  // Removed from the site at Yash's request (2026-12-05).
  { id: "github", label: "GitHub", href: null, status: "pending" },
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/yashkhairnar", status: "verified" },
  { id: "email", label: "Email", href: "mailto:yashk3105@gmail.com", status: "provided" },
  // Drop the PDF in public/resume/ and set href to "/resume/<file>.pdf".
  { id: "resume", label: "Résumé", href: "/resume/Yash_Khairnar_Resume.pdf", status: "verified" },
];

export function getLink(id: SocialLink["id"]): SocialLink | undefined {
  const l = links.find((x) => x.id === id);
  if (!l || !l.href) return undefined;
  return l;
}

export function getEmail(): string | null {
  const l = getLink("email");
  return l?.href ? l.href.replace(/^mailto:/, "") : null;
}

export const nav = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "architecture", label: "Architecture" },
  { id: "contact", label: "Contact" },
] as const;
