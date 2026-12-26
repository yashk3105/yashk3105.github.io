/**
 * Everything the site says, in one typed file. The page, the case-study drawers, the command palette,
 * the résumé page and its PDF (`npm run resume`) all read from here.
 *
 * Two content rules, checked by tests/unit/content.test.ts:
 *  - No figures from IBM engagements, and no client names.
 *  - Optional links left as `null` are hidden, never shown as dead buttons.
 */

export type LensId = "all" | "ai" | "sde" | "fde" | "data";
export type DomainId = "ai" | "backend" | "data" | "infra";

export interface ArchNode {
  id: string;
  label: string;
  /** Grid position in the diagram: 3 columns, any number of rows. */
  col: 0 | 1 | 2;
  row: number;
  kind: "source" | "service" | "model" | "store" | "human";
  what: string;
  why: string;
  tradeoff: string;
}
export interface CaseStudy {
  id: string;
  slug: string;
  domain: string;
  timeframe: string | null;
  title: string;
  outcome: string;
  tags: [string, string, string];
  summary: { problem: string; constraints: string; impact: string[]; /** Which impact line is shown first. */ lead: number; };
  nodes: ArchNode[];
  edges: Array<[string, string]>;
  deepDive: Array<{ topic: "Scalability" | "Reliability" | "Observability"; title: string; body: string }>;
  links: { github: string | null; demo: string | null; writeup: string | null };
  note: string;
}
export interface Metric { id: string; value: string; label: string; source: "Career" | "Personal project"; detail: string }
export interface Skill { id: string; name: string; domain: DomainId; context: string; projects: string[] }
export interface Outcome { title: string; project?: string; context: string; action: string; result: string }
export interface Role { id: string; company: string; title: string; period: string; location: string | null; summary: string; outcomes: Outcome[] }
export interface Lens {
  id: LensId;
  label: string;
  /** Short name on small screens. */
  short: string;
  line: string;
  metrics: [string, string, string, string];
  projects: string[];
  skills: string[];
}

export const profile = {
  name: "Yash Khairnar",
  monogram: "YK",
  title: "Technical Lead | AI Engineer | Forward Deployed Engineer",
  company: "IBM",
  location: "Atlanta, GA",
  years: "5+",
  siteUrl: "https://yashk3105.github.io",
  headline: "AI systems that regulated enterprises can audit and rely on.",
  /** The hero's second line. The résumé keeps `subheadline` as its summary. */
  lede:
    "For 5+ years I've built data and AI systems for healthcare, life sciences and finance, now as a technical lead at IBM. There I built the evaluation that catches an AI agent's regressions before release. In my own projects, AI agents build software under rules they can't change, and every step leaves a record you can check.",
  /** Three facts under the hero: real work first, then two counts from my own projects. */
  proof: [
    { value: "~29", label: "services I built, used by 500+ technical employees", href: "#experience" },
    { value: "34", label: "tasks built by my AI agents, approved by me", href: "#project-ai-team" },
    { value: "2,613", label: "automated tests on my AI platform", href: "#impact" },
  ],
  subheadline:
    "Technical lead at IBM, with 5+ years across healthcare, life sciences and finance. I build distributed systems and AI agents people can audit, and the evaluation that proves they work.",
  description:
    "Yash Khairnar, technical lead and AI engineer in Atlanta, builds AI systems that regulated enterprises can audit and rely on: evaluation, guardrails and records.",
  email: "yashk3105@gmail.com",
  linkedin: "https://www.linkedin.com/in/yashkhairnar",
  github: "https://github.com/yashk3105",
  /** Add a booking link here to show it in the footer and command palette. */
  calendar: null as string | null,
  resumePdf: "/resume/Yash_Khairnar_Resume.pdf",
  signoff: "Designed & engineered with precision · Atlanta, GA",
};

export const brief = {
  who: "Technical lead at IBM. 5+ years building data and AI systems in regulated healthcare, with earlier work at Elevance Health.",
  strengths: [
    "Agentic AI for production, with clear data boundaries and people who approve what matters.",
    "Leading delivery teams and turning vague needs into systems that ship.",
  ],
  proof: [
    "Built the evaluation pipeline that raised agent accuracy and catches regressions before release.",
    "Built VeriLedger, which checks every figure of a financial draft against SEC annual reports: all 41 wrong figures caught in a test of 173, none passed as right.",
    "Built Black Swan, a multi-model AI platform covered by 2,600+ automated tests.",
    "Run a team of AI agents that has built 34 tasks, each approved by me. The team can't approve or merge its own work.",
    "M.S. in Information Systems, Georgia State University.",
  ],
};

export const metrics: Metric[] = [
  { id: "leadership", source: "Career", value: "5+ yrs", label: "Leadership & delivery", detail: "Enterprise software, data and AI, now as a technical lead of cross-functional teams." },
  { id: "domains", source: "Career", value: "3", label: "Regulated domains", detail: "Production systems in healthcare, life sciences and healthcare finance." },
  { id: "tests", source: "Personal project", value: "2,613", label: "Automated tests", detail: "Covering a multi-model AI workflow system. Counted December 21, 2026." },
  { id: "approved", source: "Personal project", value: "34", label: "Agent-built tasks, approved by me", detail: "Across four projects, each with tests written first, a build, a review and a test run. The team can't approve or merge its own work. Counted December 23, 2026." },
  { id: "services", source: "Career", value: "~29", label: "Services built at Elevance Health", detail: "About 29 services I built there, used by 500+ technical employees." },
  { id: "latency", source: "Personal project", value: "9–37 ms", label: "Median API response", detail: "Across 8 metrics endpoints, one request at a time. Measured December 18, 2026." },
];

export const projects: CaseStudy[] = [
  {
    id: "evaluation",
    slug: "agentic-ai-evaluation-observability",
    domain: "AI evaluation",
    timeframe: "IBM",
    title: "Agentic AI Evaluation & Observability Pipeline",
    outcome: "Raised agent accuracy by measuring every step, not just the final answer.",
    tags: ["Agent tracing", "Python", "PostgreSQL"],
    summary: {
      problem: "An agent can reach a wrong answer through a wrong tool call, missing context or a bad plan. Scoring only the final answer shows that it failed, not why.",
      constraints: "Runs had to be comparable from one version to the next, cost and latency had to be visible beside quality, and people needed a say where an automatic score wasn't enough.",
      lead: 1,
      impact: [
        "Agent accuracy rose across the benchmark, version by version.",
        "The benchmark replays against each change, so a regression shows up before release.",
        "Every run carries its step trace, latency and model cost.",
      ],
    },
    nodes: [
      { id: "cases", label: "Benchmark", col: 0, row: 0, kind: "source", what: "A fixed set of test cases with expected outcomes.", why: "A fixed set makes two versions comparable. Without it, every improvement is an impression.", tradeoff: "A fixed set ages. New failure types have to be added on purpose, and kept apart from the cases used for tuning." },
      { id: "runner", label: "Agent runner", col: 1, row: 0, kind: "service", what: "Runs each case against one version of the agent, prompts and tools.", why: "Pinning the version ties each score to one exact configuration.", tradeoff: "Full runs cost time and tokens, so small changes start with a subset." },
      { id: "tracer", label: "Tool-call tracer", col: 2, row: 0, kind: "service", what: "Records each step: the plan, the tool called, its inputs, its output and how long it took.", why: "Most agent failures start in the middle of a run. Step traces point to the one that went wrong.", tradeoff: "Detailed traces take storage and need care with sensitive inputs." },
      { id: "store", label: "PostgreSQL store", col: 2, row: 1, kind: "store", what: "Keeps runs, steps, scores, latency and cost in related tables.", why: "The questions are relational: which step, in which version, at what cost. SQL answers them directly.", tradeoff: "A dedicated tracing product gives ready-made screens. Owning the schema gives freedom in the questions." },
      { id: "scoring", label: "Scoring", col: 1, row: 1, kind: "model", what: "Checks what can be verified in code first, then applies a rubric to the rest.", why: "Code checks are cheap and repeatable. A model judge is kept for what code can't decide.", tradeoff: "A model judge can be wrong too, so its scores are sampled by people." },
      { id: "review", label: "Human review", col: 0, row: 1, kind: "human", what: "People check unclear and sampled results, and their corrections feed the next version.", why: "It keeps the score honest and turns disagreements into better cases.", tradeoff: "Review time is limited, so it goes to the cases that teach the most." },
    ],
    edges: [["cases", "runner"], ["runner", "tracer"], ["tracer", "store"], ["store", "scoring"], ["scoring", "review"], ["review", "cases"]],
    deepDive: [
      { topic: "Scalability", title: "Replay without redoing everything", body: "Cases run independently, so a suite can be split up, resumed, or limited to the cases a change affects." },
      { topic: "Reliability", title: "Regressions block, averages don't hide them", body: "Versions are compared case by case. A higher average still fails if it breaks something that worked." },
      { topic: "Observability", title: "Quality, speed and cost together", body: "Each step records its latency and token cost next to its result, so a better answer that costs too much is easy to spot." },
    ],
    links: { github: null, demo: null, writeup: null },
    note: "The diagram is a simplified illustration. Source code is private.",
  },
  {
    id: "black-swan",
    slug: "black-swan-multi-model-ai-platform",
    domain: "AI orchestration",
    timeframe: "2026",
    title: "Black Swan: Multi-Model AI Workflow Platform",
    outcome: "Runs an AI writer, an AI reviewer, a backup model and a small local model as one system that keeps working when a model runs out.",
    tags: ["FastAPI", "Next.js", "Playwright"],
    summary: {
      problem: "Teams want AI to take over repetitive work, but one model on its own is hard to build a process on. Work stops when a provider runs out, and a confident answer isn't always a correct one.",
      constraints: "It runs on one machine that may sleep or restart, with a tight token budget. Nothing may be accepted without a check, and sensitive steps wait for a person.",
      lead: 0,
      impact: [
        "Work moves to another model when one reaches its limit, and the log shows which model did it.",
        "Crashed jobs are recovered, and finished steps are never paid for twice.",
        "2,613 automated tests, and a 9 to 37 ms median response on its metrics endpoints.",
      ],
    },
    nodes: [
      { id: "dashboard", label: "Dashboard", col: 0, row: 0, kind: "source", what: "A Next.js app to start work, review results and see what every agent did.", why: "Showing the work in progress makes a problem easy to trace and stop.", tradeoff: "A real interface costs more than a script, but people only trust what they can see." },
      { id: "queue", label: "Job runner", col: 1, row: 0, kind: "service", what: "Claims jobs from PostgreSQL with SKIP LOCKED. A heartbeat keeps each lease alive.", why: "One database holds the queue and the results, so there is no second system to keep in sync.", tradeoff: "A message broker would handle far more load. At this scale it would mostly add upkeep." },
      { id: "router", label: "LLM router", col: 2, row: 0, kind: "service", what: "Sends each step to a suitable model, tracks limits and falls back when one is out.", why: "Short, simple steps go to cheaper models. The strongest model is kept for writing and judgment.", tradeoff: "Some steps must not fall back silently, such as an independent review. Those wait instead." },
      { id: "models", label: "Model pool", col: 2, row: 1, kind: "model", what: "Three hosted models from different providers, and a small local model (9B).", why: "Different models make different mistakes, which is what makes a cross-check useful.", tradeoff: "Four models mean four sets of limits and output habits, all hidden behind one gateway." },
      { id: "gates", label: "Validation gates", col: 1, row: 1, kind: "human", what: "Code checks first, then review by a model that didn't write the output, then a person where it matters.", why: "The strictest reviewer decides, and approval is tied to the exact final version.", tradeoff: "Checks add time and tokens. If no reviewer is available, the output stays blocked." },
      { id: "store", label: "PostgreSQL", col: 0, row: 1, kind: "store", what: "Holds the queue, checkpoints, normalized records and every usage metric.", why: "One source of truth lets a restart continue from saved steps and lets dashboards refresh without a model call.", tradeoff: "Everything depends on one database, so backups run before each schema change." },
    ],
    edges: [["dashboard", "queue"], ["queue", "router"], ["router", "models"], ["models", "gates"], ["gates", "store"], ["store", "dashboard"]],
    deepDive: [
      { topic: "Scalability", title: "Lanes instead of one long line", body: "Separate lanes, with slots reserved for work started by hand, keep long background jobs from blocking it." },
      { topic: "Reliability", title: "Recover without repeating", body: "Leases expire when a worker dies, late results from a lost job are rejected, and agent sessions resume from saved checkpoints." },
      { topic: "Observability", title: "Metrics without model calls", body: "Every model call is one database row with tokens, latency and outcome. The dashboard is plain SQL over those rows." },
    ],
    links: { github: null, demo: "https://yashk3105.github.io/black-swan/", writeup: "https://github.com/yashk3105/black-swan" },
    note: "A personal project, built with AI coding agents: I set the requirements, made the design decisions and reviewed the results. Source code is private.",
  },
  {
    id: "clinical",
    slug: "clinical-agentic-ai-platform",
    domain: "Healthcare AI",
    timeframe: "IBM",
    title: "Clinical Agentic AI Platform",
    outcome: "Automates clinical data validation and discrepancy analysis, without patient data ever reaching a model.",
    tags: ["AI reviewer on Bedrock", "LangChain", "Snowflake"],
    summary: {
      problem: "Clinical analysts validated data and investigated discrepancies largely by hand. It was slow, hard to scale and easy to get inconsistent.",
      constraints: "Protected health information could not be exposed to a model, and every flag had to be explainable to the person accountable for it.",
      lead: 1,
      impact: [
        "Validation, exception handling and reporting run as a production agent workflow.",
        "Analysts get summaries and issue reports in one click, and stay responsible for decisions.",
        "Every agent run is traced, so production issues get a root cause instead of a guess.",
      ],
    },
    nodes: [
      { id: "sources", label: "Clinical data", col: 0, row: 0, kind: "source", what: "Inbound data from several upstream systems.", why: "Arrival is the first point where a problem can be seen, so checks start here.", tradeoff: "Supporting several formats early costs effort and avoids special cases later." },
      { id: "warehouse", label: "Snowflake layer", col: 1, row: 0, kind: "store", what: "SQL and Python checks flag inconsistencies and produce aggregated summaries.", why: "Protected health information stays in this layer. The AI layer can't leak what it never receives.", tradeoff: "Aggregated context makes explanations less specific. In a clinical setting that is the right trade." },
      { id: "agents", label: "LangChain agents", col: 2, row: 0, kind: "service", what: "Separate agents handle validation, exceptions and report writing.", why: "Separate steps can be tested, traced and improved one at a time.", tradeoff: "More moving parts than one prompt, but each failure is visible and recoverable." },
      { id: "bedrock", label: "AI reviewer on Bedrock", col: 2, row: 1, kind: "model", what: "Explains flagged issues and drafts reports from aggregated data.", why: "Bedrock keeps model access inside the same AWS environment as the rest of the platform.", tradeoff: "A managed service limits tuning options in exchange for simpler governance." },
      { id: "audit", label: "Agent audit", col: 1, row: 1, kind: "service", what: "Traces execution, results and failures for each run.", why: "Regulated work needs an answer to “why was this flagged?” long after the run.", tradeoff: "Keeping full history costs storage and saves investigations." },
      { id: "analyst", label: "Analyst dashboard", col: 0, row: 1, kind: "human", what: "A Streamlit app on AWS with summaries and issue reports.", why: "Streamlit put a useful tool in front of analysts quickly, in the team's main language.", tradeoff: "Less control over the interface than a custom front end." },
    ],
    edges: [["sources", "warehouse"], ["warehouse", "agents"], ["agents", "bedrock"], ["agents", "audit"], ["bedrock", "audit"], ["audit", "analyst"]],
    deepDive: [
      { topic: "Scalability", title: "Compute goes to the data", body: "Heavy checks run as SQL in the warehouse, so data stays in place and the agents only handle what was flagged." },
      { topic: "Reliability", title: "Pipelines find, agents explain", body: "Deterministic checks decide what is inconsistent. Agents add explanation and never become the source of truth." },
      { topic: "Observability", title: "Auditing built in from the start", body: "Each agent step is recorded with its result or failure, which makes root-cause analysis routine." },
    ],
    links: { github: null, demo: null, writeup: null },
    note: "The diagram is illustrative. Nothing here shows client names, code, identifiers or data.",
  },
  {
    id: "modernization",
    slug: "claims-automation-analytics",
    domain: "Enterprise modernization",
    timeframe: "IBM",
    title: "Enterprise Analytics & Application Modernization",
    outcome: "Led the teams that moved a Fortune 500 healthcare enterprise's claims systems toward automated, cloud-based services.",
    tags: ["AWS", "Teradata", "Microservices"],
    summary: {
      problem: "Claims processing was held back by slow data retrieval, reports needed heavy manual work, and improper payouts were hard to catch.",
      constraints: "Healthcare claims fall under HIPAA, and the legacy adjudication logic had to keep running while it was being replaced.",
      lead: 2,
      impact: [
        "Claims processing and report generation became faster, with far less manual reporting.",
        "Automated detection now surfaces suspected upcoding for people to confirm.",
        "Legacy adjudication logic moved to microservices on AWS in steps, without a big-bang rewrite.",
      ],
    },
    nodes: [
      { id: "claims", label: "Claims sources", col: 0, row: 0, kind: "source", what: "Claims, eligibility and provider data from existing systems.", why: "Integrating with what was there let delivery start before any system was replaced.", tradeoff: "Legacy formats add mapping work that only pays off over time." },
      { id: "legacy", label: "Legacy adjudication", col: 1, row: 0, kind: "service", what: "The established claims rules, kept running through the migration.", why: "These rules pay real claims. Replacing them in one step was too risky.", tradeoff: "Two systems run side by side for a while, in exchange for much lower risk." },
      { id: "services", label: "Microservices", col: 2, row: 0, kind: "service", what: "Adjudication logic rebuilt as services on AWS, one piece at a time.", why: "Small services can be released, checked and rolled back on their own.", tradeoff: "More services mean more contracts and monitoring to own." },
      { id: "warehouse", label: "Teradata", col: 1, row: 1, kind: "store", what: "The claims warehouse behind validation and reporting.", why: "Tuning SQL and indexes came first. It made reports faster before any report code changed.", tradeoff: "Tuning an older platform is less exciting than replacing it, and delivered sooner." },
      { id: "fraud", label: "Fraud detection", col: 2, row: 1, kind: "model", what: "Pandas, NumPy and AutoML models that flag suspected upcoding.", why: "AutoML made it quick to compare approaches on tabular claims data.", tradeoff: "Models flag suspicion, not proof, so people confirm each case." },
      { id: "analytics", label: "Analytics", col: 0, row: 1, kind: "human", what: "Reporting for business teams, including IBM Cognos Analytics.", why: "Automated reports free analysts for the work that needs judgment.", tradeoff: "Standard reports cover most needs. Unusual questions still need an analyst." },
    ],
    edges: [["claims", "legacy"], ["legacy", "services"], ["legacy", "warehouse"], ["services", "fraud"], ["warehouse", "fraud"], ["warehouse", "analytics"]],
    deepDive: [
      { topic: "Scalability", title: "Fix the data path first", body: "Retrieval and validation were the bottleneck. Tuning them helped every process that came after." },
      { topic: "Reliability", title: "Modernize in small steps", body: "Each piece of logic moved on its own, with the old path still available, so delivery never waited on a single cutover." },
      { topic: "Observability", title: "A record of every run", body: "Run history and outcomes are logged for audit, which healthcare finance requires." },
    ],
    links: { github: null, demo: null, writeup: null },
    note: "Client details are anonymized. No proprietary code, process details or data are shown.",
  },
];

export const roles: Role[] = [
  {
    id: "ibm",
    company: "IBM",
    title: "Technical Lead | AI Engineer | Forward Deployed Engineer",
    period: "Nov 2023 – Present",
    location: "Atlanta, GA",
    summary: "Architecting production agentic AI, leading engineering teams and delivering enterprise data platforms for healthcare.",
    outcomes: [
      { title: "Agent evaluation", project: "evaluation", context: "Scoring only an agent's final answer showed that it failed, not why.", action: "Built an evaluation pipeline that traces every step, scores it with code checks and a rubric, and sends unclear cases to people.", result: "Higher agent accuracy, with regressions caught before release." },
      { title: "Clinical agentic AI", project: "clinical", context: "Clinical analysts validated data and chased discrepancies by hand.", action: "Architected an agentic platform with an AI reviewer on Amazon Bedrock and LangChain, keeping patient data inside Snowflake.", result: "Validation and reporting run as a traced production workflow, with analysts in control." },
      { title: "Claims automation", project: "modernization", context: "Slow retrieval and manual reports held back healthcare claims.", action: "Led two cross-functional agile teams through warehouse tuning, Python automation, fraud detection and a move to microservices on AWS.", result: "Faster processing and reporting, far less manual work, and automated detection of suspected upcoding." },
      { title: "Patient and provider portal", context: "A life-sciences portal relied on records spread across several databases.", action: "Led discovery with stakeholders, built the matching and de-duplication logic on Salesforce Health Cloud, and redesigned the drug master data.", result: "One consistent view for visitors, and redundant schema removed with zero downtime." },
    ],
  },
  {
    id: "elevance",
    company: "Elevance Health",
    title: "Developer Senior",
    period: "Jun 2021 – Oct 2023",
    location: null,
    summary: "Built the data pipelines, batch jobs and dashboards behind claims adjudication.",
    outcomes: [
      { title: "Claims data engineering", context: "Adjudication and denial teams needed dependable data from large claims systems.", action: "Built Python ETL over Teradata and Oracle, along with COBOL, PL/SQL and DB2 batch jobs and EDI interfaces.", result: "A steady supply of claims and remittance data for adjudication and denial analytics." },
      { title: "Dashboards and automation", context: "Claims dashboards loaded slowly and routine cases still needed manual work.", action: "Tuned Tableau and Power BI dashboards, and deployed anomaly detection and adjudication bots.", result: "Shorter load times, less manual intervention and more claims adjudicated automatically." },
    ],
  },
];

export const education = [
  { id: "gsu", degree: "M.S. in Information Systems", detail: "Big Data Analytics", school: "Georgia State University", date: "May 2022" },
  { id: "srm", degree: "B.Tech in Computer Science and Engineering", detail: null, school: "SRM University", date: "Dec 2018" },
];

export const beyond = [
  { id: "speaking", title: "6x Best Speaker", detail: "Toastmasters" },
  { id: "lifting", title: "State-level deadlift champion", detail: "Powerlifting" },
  { id: "diving", title: "Certified Open Water Diver", detail: "PADI" },
];

export const domains: Array<{ id: DomainId; label: string }> = [
  { id: "ai", label: "AI & Agentic Engineering" },
  { id: "backend", label: "Backend & Systems" },
  { id: "data", label: "Data & Analytics" },
  { id: "infra", label: "Infrastructure & Tooling" },
];

/** Projects with a live demo. Each leads with the business problem, and has a small version on the page (Projects.tsx). */
export interface Build { id: "veriledger" | "ai-team" | "mastery" | "rate-limiter" | "agent-test-lab" | "event-pipeline" | "the-climb-demo"; name: string; kind: string; problem: string; does: string; /** A counted fact, with the day it was counted. */ proof: string; demo: { label: string; href: string }; source: { label: string; href: string } }
export const builds: Build[] = [
  { id: "veriledger", name: "VeriLedger", kind: "Finance and audit",
    problem: "A wrong figure in a report looks just like a right one, and whoever signs can't check them all.",
    does: "Checks every figure of a draft against the company's annual report. An AI reviewer finds the line, and code looks up the quote and does the sum again. No figure is skipped, and each has a proof a second person can confirm.",
    proof: "173 figures in two test drafts: all 41 wrong ones caught, none passed as right, with the key fixed beforehand. The drafts are invented, the filings are real SEC annual reports. Tested December 24, 2026.",
    demo: { label: "Catch a wrong figure", href: "https://yashk3105.github.io/veriledger/" }, source: { label: "Read the code", href: "https://github.com/yashk3105/veriledger" } },
  { id: "agent-test-lab", name: "Agent test lab", kind: "AI evaluation",
    problem: "A small change can make an AI help desk pay refunds against the rules, and still reply politely.",
    does: "Runs the old and the new version on the same 61 cases, ten times each. Fixed rules judge every run, then it says whether to release and shows the step where the two part.",
    proof: "In the new version shown, 13 cases end with a refund against the rules. It found 9 of 9 planted faults and raised no alarm on 4 harmless changes. The shop is invented and the model scripted.",
    demo: { label: "Compare versions", href: "https://yashk3105.github.io/agent-test-lab/" }, source: { label: "Read the demo's code", href: "https://github.com/yashk3105/agent-test-lab" } },
  { id: "ai-team", name: "AI Team", kind: "AI agents",
    problem: "AI writes code faster than people can check it, and says it's done when it isn't.",
    does: "Eight roles, from researcher to final checker, each with its own permissions. A step passes only with proof on record, and nothing is merged without my approval.",
    proof: "34 tasks approved across four projects, and 18 lessons written from its own mistakes. Counted December 23, 2026.",
    demo: { label: "Try to cheat", href: "https://yashk3105.github.io/ai-team/" }, source: { label: "How it works", href: "https://github.com/yashk3105/ai-team" } },
  { id: "the-climb-demo", name: "The Climb", kind: "Market data, made readable",
    problem: "The largest figure on a screen gets the attention, and the unusual one is missed.",
    does: "Shows market figures against their own usual, on 14 pages. The live page asks one ring three questions: what is unusual today, what is different in that sector, and how often a day is unusual.",
    proof: "120 forecasting rules were tested on 2017 to 2024. None showed which sector would beat the market, so the app makes no forecast. The page runs on an invented market; the app is private. Counted December 26, 2026.",
    demo: { label: "See what is unusual", href: "https://yashk3105.github.io/the-climb-demo/" }, source: { label: "Read the demo's code", href: "https://github.com/yashk3105/the-climb-demo" } },
  { id: "event-pipeline", name: "Event pipeline", kind: "Python and PostgreSQL",
    problem: "When a data job crashes halfway, events go missing or count twice, and nobody notices.",
    does: "Counts a stream of events that arrive twice, late or out of order. Each batch and its place in the stream are saved in one step, so a crash loses nothing.",
    proof: "In one test, 5 workers are stopped one after another during a run of 3,000 invented events. Every count came out the same as with no stops. The page is a simulation.",
    demo: { label: "Stop a worker", href: "https://yashk3105.github.io/event-pipeline/" }, source: { label: "Read the demo's code", href: "https://github.com/yashk3105/event-pipeline" } },
  { id: "rate-limiter", name: "Rate limiter", kind: "Python and Java",
    problem: "One client can slow a service down for everyone, or run up its bill.",
    does: "Decides who may go on and says when to come back. Two algorithms in two languages, held to the same answers by shared tests.",
    proof: "Under the same limit of 10 in 10 seconds, one rule let 19 requests through and the other never more than 10. Built by my AI Team, with 13 test cases shared by both languages.",
    demo: { label: "See every request", href: "https://yashk3105.github.io/rate-limiter/" }, source: { label: "Read the code", href: "https://github.com/yashk3105/rate-limiter" } },
  { id: "mastery", name: "Mastery", kind: "Adaptive learning",
    problem: "Training gives everyone the same course, and only shows who finished it.",
    does: "Every answer decides the next question, and every mistake gets its own explanation. The choice is made by plain code, so it's instant and free.",
    proof: "118 lessons and 592 practice questions, from Python and SQL to AI engineering. Every example is run before it is published. Counted December 23, 2026.",
    demo: { label: "Watch it adapt", href: "https://yashk3105.github.io/mastery/" }, source: { label: "How it works", href: "https://github.com/yashk3105/mastery" } },
];

export const skills: Skill[] = [
  { id: "agents", name: "Agentic AI", domain: "ai", context: "Multi-step agents with clear roles, in clinical validation and multi-model workflows.", projects: ["clinical", "black-swan", "evaluation"] },
  { id: "evals", name: "Agent evaluation", domain: "ai", context: "A fixed benchmark, rubric scoring and case-by-case regression checks.", projects: ["evaluation", "black-swan"] },
  { id: "tracing", name: "Agent observability", domain: "ai", context: "Step traces, tool-call records, latency and cost for every run.", projects: ["evaluation", "clinical", "black-swan"] },
  { id: "orchestration", name: "Multi-LLM orchestration", domain: "ai", context: "Routing, limits and fallbacks across three hosted models and a local one.", projects: ["black-swan"] },
  { id: "langchain", name: "LangChain", domain: "ai", context: "Validation, exception-handling and reporting agents in production.", projects: ["clinical"] },
  { id: "bedrock", name: "AI reviewer on Bedrock", domain: "ai", context: "Runs the clinical platform's analysis on aggregated data only.", projects: ["clinical"] },
  { id: "hitl", name: "Human-in-the-loop", domain: "ai", context: "Review gates where a person approves, corrects or rejects. My AI Team can't approve or merge its own work: nothing is merged without my approval.", projects: ["evaluation", "black-swan", "clinical"] },

  { id: "python", name: "Python", domain: "backend", context: "Main language for pipelines, services, agents and evaluation.", projects: ["evaluation", "black-swan", "clinical", "modernization"] },
  { id: "typescript", name: "TypeScript", domain: "backend", context: "Typed front ends and tooling, including this site.", projects: ["black-swan"] },
  { id: "fastapi", name: "FastAPI", domain: "backend", context: "The API behind Black Swan's dashboard and job queue.", projects: ["black-swan"] },
  { id: "microservices", name: "Microservices", domain: "backend", context: "Claims logic moved off a legacy system one service at a time.", projects: ["modernization"] },
  { id: "distributed", name: "Distributed systems", domain: "backend", context: "Leases, retries, idempotent steps, and one limit shared by several servers.", projects: ["black-swan", "modernization"] },
  { id: "react", name: "React & Next.js", domain: "backend", context: "Interfaces for dashboards and review tools, including this site.", projects: ["black-swan"] },
  { id: "java", name: "Java", domain: "backend", context: "Half of my rate limiter, which gives the same answers in Java and in Python.", projects: [] },

  { id: "sql", name: "SQL", domain: "data", context: "Validation, reconciliation and tuning over large claims and clinical data.", projects: ["modernization", "clinical", "evaluation"] },
  { id: "postgresql", name: "PostgreSQL", domain: "data", context: "Schema design, query tuning, and a job queue that survives restarts.", projects: ["black-swan", "evaluation"] },
  { id: "snowflake", name: "Snowflake", domain: "data", context: "The processing layer that keeps patient data away from models.", projects: ["clinical"] },
  { id: "teradata", name: "Teradata", domain: "data", context: "SQL and index tuning for claims reporting, and large-scale ETL.", projects: ["modernization"] },
  { id: "etl", name: "ETL & data quality", domain: "data", context: "Merge, de-duplicate, validate and rank records from many sources.", projects: ["clinical", "modernization"] },
  { id: "databricks", name: "Databricks", domain: "data", context: "Part of the clinical editing framework for claims.", projects: ["modernization"] },
  { id: "bi", name: "Cognos, Tableau & Power BI", domain: "data", context: "Administering and tuning enterprise reporting for business teams.", projects: ["modernization"] },

  { id: "aws", name: "AWS", domain: "infra", context: "Bedrock, S3, EMR, Glue and SNS across AI and claims work.", projects: ["clinical", "modernization"] },
  { id: "playwright", name: "Playwright", domain: "infra", context: "Browser automation with review gates, and interface tests.", projects: ["black-swan"] },
  { id: "testing", name: "Automated testing", domain: "infra", context: "2,613 tests across Black Swan's backend, local-model engine and front end.", projects: ["black-swan"] },
  { id: "docker", name: "Docker", domain: "infra", context: "Runs Black Swan's database locally.", projects: ["black-swan"] },
  { id: "mcp", name: "MCP", domain: "infra", context: "A purpose-built server that lets one model review another's work.", projects: ["black-swan"] },
  { id: "cicd", name: "CI/CD", domain: "infra", context: "Automated checks before every release, including this site.", projects: [] },
  { id: "salesforce", name: "Salesforce Health Cloud", domain: "infra", context: "Integration and data-quality work for a patient and provider portal.", projects: [] },
];

/** Order matters: the first items are what that reader sees first. Anything not listed still shows, after. */
export const lenses: Lens[] = [
  { id: "all", label: "All Focus Areas", short: "All", line: "What I've delivered, and what I've counted on my own projects.",
    metrics: ["services", "leadership", "approved", "tests"], projects: ["evaluation", "black-swan", "clinical", "modernization"], skills: [] },
  { id: "ai", label: "AI & Agentic Systems", short: "AI", line: "Agents that can be measured, traced and trusted in production.",
    metrics: ["approved", "tests", "services", "leadership"], projects: ["evaluation", "clinical", "black-swan", "modernization"], skills: ["agents", "evals", "tracing", "orchestration", "langchain", "bedrock", "hitl", "python", "mcp"] },
  { id: "sde", label: "Senior SDE", short: "SDE", line: "Services, queues and interfaces built to survive failure.",
    metrics: ["tests", "latency", "leadership", "domains"], projects: ["black-swan", "modernization", "evaluation", "clinical"], skills: ["python", "typescript", "fastapi", "microservices", "distributed", "react", "java", "postgresql", "testing", "cicd", "aws"] },
  { id: "fde", label: "Forward Deployed (FDE)", short: "FDE", line: "From a stakeholder's problem to a system they rely on.",
    metrics: ["services", "leadership", "approved", "tests"], projects: ["clinical", "modernization", "evaluation", "black-swan"], skills: ["agents", "hitl", "bedrock", "langchain", "python", "react", "etl", "salesforce", "aws"] },
  { id: "data", label: "Data Engineering", short: "Data", line: "Pipelines where quality problems show up early.",
    metrics: ["domains", "leadership", "latency", "tests"], projects: ["modernization", "clinical", "evaluation", "black-swan"], skills: ["sql", "postgresql", "snowflake", "teradata", "etl", "databricks", "bi", "python", "aws"] },
];

/** The layers in the hero diagram. */
export const layers = [
  { id: "client", label: "Client / UX", caption: "Interfaces people use to ask, review and approve." },
  { id: "orchestration", label: "Orchestration", caption: "Routes each step, retries failures and keeps work moving." },
  { id: "eval", label: "Eval & Telemetry", caption: "Traces every step, with its quality, latency and cost." },
  { id: "data", label: "Data Layer", caption: "One source of truth, with sensitive data kept inside." },
];
