import { metrics, roles } from "@/content/profile";
import { projects } from "@/content/projects";
import { skills } from "@/content/skills";
import { education } from "@/content/profile";
import { site } from "@/data/site";
import { SHOW_PENDING, visible } from "@/lib/visibility";

/**
 * "Ask about Yash": a deterministic, offline knowledge base built only from approved
 * portfolio content. No network calls, no LLM, nothing beyond what the page already shows.
 */
export interface KbEntry {
  id: string;
  question: string;
  keywords: string[];
  answer: string;
  links: Array<{ label: string; href: string }>;
}

const STOP = new Set(
  "a an the is are was what which who how does do did yash his he him of in on for to and or with about has have tell me any can you".split(" "),
);

export function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9+#./\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t && !STOP.has(t));
}

export function buildKnowledgeBase(showPending = SHOW_PENDING): KbEntry[] {
  const vs = visible(skills, showPending);
  const vp = visible(projects, showPending);
  const vr = visible(roles, showPending);
  const vm = visible(metrics, showPending);
  const ve = visible(education, showPending);
  const link = (slug: string, label: string) => ({ label, href: `/projects/${slug}/` });

  const byDomain = (d: string) => vs.filter((s) => s.domain === d).map((s) => s.name).join(", ");

  const kb: KbEntry[] = [
    {
      id: "tech",
      question: "What technologies does Yash use?",
      keywords: ["technologies", "tech", "stack", "tools", "languages", "skills", "python", "sql", "cloud", "aws"],
      answer: `Backend: ${byDomain("backend")}. AI: ${byDomain("ai")}. Data: ${byDomain("data")}. Cloud: ${byDomain("cloud")}. Frontend: ${byDomain("frontend")}. The skill explorer shows how each one is used.`,
      links: [{ label: "Capability explorer", href: "/#skills" }],
    },
    {
      id: "ai",
      question: "What is his AI engineering experience?",
      keywords: ["ai", "llm", "agentic", "agents", "genai", "generative", "machine", "ml", "artificial", "intelligence", "prompt"],
      answer:
        "At IBM, for a Fortune 500 healthcare payer, Yash architected a production agentic AI platform (Claude on Amazon Bedrock, orchestrated with LangChain) that automates clinical data validation and discrepancy analysis for 10+ analysts. Snowflake SQL and Python pipelines flag inconsistencies for the agents, PHI never reaches the model, and agent auditing and observability tooling traces every run.",
      links: vp.some((p) => p.id === "clinical-agentic-ai")
        ? [link("clinical-agentic-ai-platform", "Clinical Agentic AI Platform")]
        : [],
    },
    {
      id: "problems",
      question: "What enterprise problems has he solved?",
      keywords: ["problems", "solved", "enterprise", "business", "impact", "outcomes", "results", "automation"],
      answer:
        "Clinical data validation at scale with agentic AI; claims automation, reporting and fraud detection for a large health insurer; and a cross-database data integration and master-data redesign for a pharmaceutical patient and provider portal.",
      links: vp.filter((p) => p.id !== "fullstack").map((p) => link(p.slug, p.title)),
    },
    {
      id: "backend",
      question: "Which projects demonstrate backend architecture?",
      keywords: ["backend", "api", "apis", "architecture", "services", "system", "design", "integration", "distributed"],
      answer:
        "The portal integration case study covers cross-database ETL, de-duplication and master data. The claims work includes migrating legacy adjudication logic to microservices on AWS. The clinical platform shows agent orchestration and observability, and the Architecture Lab lets you explore retry, circuit-breaker and fallback behaviour interactively.",
      links: [
        ...vp.filter((p) => p.id === "enterprise-api" || p.id === "clinical-agentic-ai").map((p) => link(p.slug, p.title)),
        { label: "Inside the Architecture", href: "/#architecture" },
      ],
    },
    {
      id: "leadership",
      question: "What leadership experience does he have?",
      keywords: ["leadership", "lead", "leader", "manage", "team", "mentor", "stakeholders", "technical"],
      answer:
        "Yash led two cross-functional agile teams (5+ engineers) on claims automation, led technical discovery with life-sciences stakeholders, and mentored 3 junior developers through weekly code reviews.",
      links: [{ label: "Engineering philosophy", href: "/#about" }],
    },
    {
      id: "experience",
      question: "Where has he worked?",
      keywords: ["worked", "work", "experience", "employer", "company", "companies", "ibm", "career", "job", "role"],
      answer: vr
        .map((r) => `${r.company}${r.client ? ` (for ${r.client})` : ""}: ${r.functionalTitle ?? "software development"}${r.start ? `, ${r.start.slice(0, 4)}–${r.current ? "present" : (r.end ?? "").slice(0, 4)}` : ""}`)
        .join(". ") + ".",
      links: [{ label: "Career journey", href: "/#experience" }],
    },
    {
      id: "education",
      question: "What is his education?",
      keywords: ["education", "degree", "university", "school", "masters", "ms", "btech", "georgia", "srm", "study"],
      answer: ve.map((e) => `${e.degree}, ${e.school}${e.focus ? ` (${e.focus.toLowerCase()})` : ""}`).join(". ") + ".",
      links: [{ label: "Education", href: "/#education" }],
    },
    {
      id: "location",
      question: "Where is he based?",
      keywords: ["where", "based", "location", "located", "live", "atlanta", "georgia", "remote", "relocate"],
      answer: `${site.locationLong}.`,
      links: [{ label: "Contact", href: "/#contact" }],
    },
    {
      id: "privacy",
      question: "How does he handle sensitive healthcare data with AI?",
      keywords: ["privacy", "phi", "hipaa", "security", "sensitive", "patient", "data", "governance", "safe", "compliance"],
      answer:
        "PHI stays in the Snowflake SQL/Python processing layer and models only ever receive aggregated data. Agent runs are traced end to end for auditing and root-cause analysis.",
      links: vp.some((p) => p.id === "clinical-agentic-ai")
        ? [link("clinical-agentic-ai-platform", "Clinical Agentic AI Platform")]
        : [],
    },
    {
      id: "contact",
      question: "How can I contact him?",
      keywords: ["contact", "email", "reach", "hire", "linkedin", "github", "resume", "cv", "connect"],
      answer: "The contact section at the bottom of the page has every confirmed contact link.",
      links: [{ label: "Contact", href: "/#contact" }],
    },
  ];

  if (vm.length) {
    kb.push({
      id: "metrics",
      question: "What measurable impact has he had?",
      keywords: ["metrics", "numbers", "measurable", "impact", "efficiency", "savings", "results", "percent"],
      answer: vm.map((m) => `${m.prefix ?? ""}${m.value.toLocaleString("en-US")}${m.suffix ?? ""}: ${m.label.toLowerCase()}`).join("; ") + ".",
      links: [{ label: "Measured results", href: "/#impact" }],
    });
  }

  // One entry per visible skill, so "does he know Snowflake?" works.
  for (const s of vs) {
    kb.push({
      id: `skill-${s.id}`,
      question: `Does he use ${s.name}?`,
      keywords: tokenize(s.name).concat(s.id),
      answer: `${s.name}: ${s.usage}`,
      links: vp.filter((p) => s.projects.includes(p.id)).map((p) => link(p.slug, p.title)),
    });
  }
  return kb;
}

export interface AskResult {
  entry: KbEntry | null;
  score: number;
}

export function ask(query: string, kb: KbEntry[]): AskResult {
  const q = tokenize(query.slice(0, 300));
  if (!q.length) return { entry: null, score: 0 };
  let best: AskResult = { entry: null, score: 0 };
  for (const e of kb) {
    const kw = new Set(e.keywords.map((k) => k.toLowerCase()));
    const qq = new Set(tokenize(e.question));
    let score = 0;
    for (const t of q) {
      if (kw.has(t)) score += e.id.startsWith("skill-") ? 3 : 2;
      else if (qq.has(t)) score += 1;
      else if (t.length > 3 && [...kw].some((k) => k.startsWith(t) || t.startsWith(k))) score += 1;
    }
    if (score > best.score) best = { entry: e, score };
  }
  return best.score >= 2 ? best : { entry: null, score: best.score };
}
