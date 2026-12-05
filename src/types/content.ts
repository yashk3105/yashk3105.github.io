/**
 * Every published fact carries a verification status.
 *
 * - "verified":  confirmed against a primary source (résumé, LinkedIn, public record).
 * - "provided":  stated directly by Yash in the project brief (authorised source), not yet
 *                cross-checked against the résumé.
 * - "pending":   suggested in the brief but explicitly flagged "subject to verification".
 *                Hidden from production builds unless NEXT_PUBLIC_SHOW_PENDING=true,
 *                in which case it renders with a visible "Pending verification" badge.
 *
 * See docs/CONTENT_VERIFICATION.md for the source of each fact.
 */
export type Verification = "verified" | "provided" | "pending";

export interface Verifiable {
  status: Verification;
}

export interface SocialLink {
  id: "github" | "linkedin" | "email" | "resume";
  label: string;
  href: string | null;
  status: Verification;
}

export interface Competency {
  id: string;
  title: string;
  problem: string;
  approach: string;
  signals: string[];
}

export type SkillDomain =
  | "backend"
  | "ai"
  | "data"
  | "cloud"
  | "frontend"
  | "architecture";

export interface Skill extends Verifiable {
  id: string;
  name: string;
  domain: SkillDomain;
  /** What the technology is, in one sentence, for non-specialists. */
  what: string;
  /** How Yash has used it. Only verified/provided usage is stated plainly. */
  usage: string;
  /** Project ids this skill is associated with. */
  projects: string[];
}

export interface ExperienceDetail {
  label: string;
  items: string[];
}

export interface Role extends Verifiable {
  id: string;
  company: string;
  /** Client the engagement was for (client engagements; unused on the site). */
  client: string | null;
  /** Official HR title, if known. */
  officialTitle: string | null;
  /** Functional / project title, if different from the HR title. */
  functionalTitle: string | null;
  start: string | null; // ISO yyyy-mm
  end: string | null; // ISO yyyy-mm, null = present
  current: boolean;
  location: string | null;
  summary: string;
  focus: string[];
  details: ExperienceDetail[];
  projects: string[];
}

export interface Metric extends Verifiable {
  id: string;
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  kind:
    | "efficiency"
    | "budget-reallocation"
    | "cost-savings"
    | "cost-avoidance"
    | "revenue"
    | "scale";
  measures: string;
  context: string;
  projectId: string | null;
}

export interface ArchNode {
  id: string;
  label: string;
  sub: string;
  responsibility: string;
  tech: string[];
  dataFlow: string;
  reliability: string;
  security: string;
  tradeoff: string;
}

export interface CaseStudy extends Verifiable {
  id: string;
  slug: string;
  index: string;
  title: string;
  tagline: string;
  label: "Production" | "Illustrative" | "In development";
  problem: string;
  context: string;
  role: string;
  solution: string;
  stack: Array<{ name: string; status: Verification }>;
  decisions: Array<{ title: string; body: string }>;
  security: string[];
  tradeoffs: string[];
  results: string[]; // metric ids
  lessons: string[];
  links: Array<{ label: string; href: string }>;
  confidentiality: string;
}

export interface Education extends Verifiable {
  id: string;
  school: string;
  degree: string;
  focus: string | null;
  dates: string | null;
}

export interface Interest extends Verifiable {
  id: string;
  title: string;
  trait: string;
  body: string;
}
