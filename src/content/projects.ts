import type { ArchNode, CaseStudy } from "@/types/content";

/**
 * Case studies. Descriptions stay at the level of detail Yash provided in the brief.
 * Architecture diagrams are explicitly labelled illustrative. No employer code,
 * endpoints, identifiers, screenshots or patient data appear anywhere.
 */
export const projects: CaseStudy[] = [
  {
    id: "clinical-agentic-ai",
    slug: "clinical-agentic-ai-platform",
    index: "01",
    title: "Clinical Agentic AI Platform",
    tagline:
      "A production agentic AI platform that automates clinical data validation and discrepancy analysis, without PHI ever reaching the model.",
    label: "Production",
    status: "verified",
    problem:
      "Clinical analysts validated data and investigated discrepancies largely by hand: reconciling fragmented healthcare data, checking it against complex rules, and writing up what they found. It was slow, hard to scale and easy to get inconsistent.",
    context:
      "Built at IBM for a Fortune 500 healthcare payer. Clinical data feeds decisions that matter, so automation had to raise throughput without weakening governance or the ability to explain why a record was flagged, and protected health information could not be exposed to a model.",
    role:
      "At IBM, architected the platform end to end: agent orchestration, the data pipelines feeding it, the analyst dashboard, and the auditing and observability tooling.",
    solution:
      "Snowflake SQL and Python pipelines flag data inconsistencies. LLM agents orchestrated in LangChain, running Claude on Amazon Bedrock, handle validation, exception handling and report generation from aggregated data. Analysts get one-click summaries and issue reports in a Streamlit dashboard on AWS, and every agent run is traced for root-cause analysis.",
    stack: [
      { name: "Claude on Amazon Bedrock", status: "verified" },
      { name: "LangChain", status: "verified" },
      { name: "Python", status: "verified" },
      { name: "Snowflake", status: "verified" },
      { name: "Streamlit", status: "verified" },
      { name: "AWS", status: "verified" },
      { name: "Agent observability", status: "verified" },
    ],
    decisions: [
      {
        title: "PHI stays in the data layer",
        body: "Protected health information never leaves the Snowflake SQL/Python processing layer. Models only ever see aggregated data, so the AI layer can't leak what it never receives.",
      },
      {
        title: "Pipelines find, agents explain",
        body: "Deterministic SQL and Python checks flag inconsistencies. Agents take those flags and handle exception handling and report generation, where they add value without being the source of truth.",
      },
      {
        title: "Orchestrate agents explicitly",
        body: "Validation, exception handling and reporting are separate agent steps in LangChain, so each one can be tested, traced and improved on its own.",
      },
      {
        title: "Observability from day one",
        body: "Agent auditing traces execution, results and failures, so production issues get a root cause instead of a guess.",
      },
    ],
    security: [
      "PHI stays in the Snowflake processing layer; models receive aggregated data only.",
      "Every agent run is traced and auditable.",
      "Model output feeds reports for analysts, who remain accountable for decisions.",
    ],
    tradeoffs: [
      "Sending models only aggregated data limits how specific explanations can be, which is the right trade in a clinical setting.",
      "Step-level agent orchestration adds moving parts but makes failures observable and recoverable.",
    ],
    results: ["analyst-efficiency", "budget-reallocation", "automation-efficiency"],
    lessons: [
      "The hard part of applied AI in healthcare is not the model. It is the data boundary, governance and observability around it.",
      "Analysts adopt tools that show their work; traceability is a feature.",
    ],
    links: [],
    confidentiality:
      "The diagram is illustrative. Nothing here reproduces client code, identifiers, endpoints or data.",
  },
  {
    id: "workflow-automation",
    slug: "claims-automation-analytics",
    index: "02",
    title: "Claims Automation & Analytics",
    tagline: "Faster claims processing, automated reporting and fraud detection for a Fortune 500 healthcare payer.",
    label: "Production",
    status: "verified",
    problem:
      "Claims processing was held back by slow data retrieval and validation, reports took too long to generate and needed heavy manual effort, and improper payouts from upcoding were hard to catch.",
    context:
      "Built at IBM for a Fortune 500 healthcare payer, as technical lead of two cross-functional agile teams (5+ engineers) delivering claims automation, eligibility and provider integration.",
    role: "At IBM, led both teams and drove the performance, reporting, fraud-detection and microservices work.",
    solution:
      "Cut latency in data retrieval and validation; tuned SQL and indexing in the Teradata warehouse; replaced manual reports with Python automation; built upcoding-fraud detection with Pandas, NumPy and AutoML; and migrated legacy adjudication logic to microservices on AWS.",
    stack: [
      { name: "Python", status: "verified" },
      { name: "SQL / Teradata", status: "verified" },
      { name: "Pandas & NumPy", status: "verified" },
      { name: "AutoML", status: "verified" },
      { name: "AWS (S3, EMR, Glue, SNS)", status: "verified" },
      { name: "Snowflake", status: "verified" },
      { name: "Databricks", status: "verified" },
      { name: "Microservices", status: "verified" },
    ],
    decisions: [
      {
        title: "Fix the warehouse before the report",
        body: "Report generation got 80% faster from SQL tuning and indexing in Teradata, before any reporting code changed.",
      },
      {
        title: "Automate the repetitive, keep people on judgement",
        body: "Python automation removed 90% of manual reporting effort, leaving analysts the work that needs judgement.",
      },
      {
        title: "Modernise incrementally",
        body: "Legacy claims adjudication logic moved to microservices on AWS step by step, improving scalability and maintainability without a big-bang rewrite.",
      },
    ],
    security: ["Healthcare claims data handled under HIPAA constraints.", "Run history and outcomes logged for audit."],
    tradeoffs: [
      "Automated fraud detection surfaces suspected cases; people still confirm them before action.",
      "Incremental migration keeps two systems alive for a while, in exchange for much lower risk.",
    ],
    results: ["claims-performance", "manual-reporting"],
    lessons: [
      "Most automation gains come from standardising the process and fixing the data path, not from speeding up any one step.",
      "Upcoding-fraud detection identified about $19M in suspected improper payouts.",
    ],
    links: [],
    confidentiality: "No client process details, code or data are shown.",
  },
  {
    id: "enterprise-api",
    slug: "patient-provider-portal-integration",
    index: "03",
    title: "Patient & Provider Portal Data Integration",
    tagline: "Cross-database integration and master data redesign for a life-sciences patient and provider portal.",
    label: "Production",
    status: "verified",
    problem:
      "A life-sciences company's patient and provider portal needed data from disparate databases merged into one trustworthy view, while drug master data had quality defects affecting pharmacy systems.",
    context:
      "Built at IBM for a Fortune 500 life-sciences company on Salesforce Health Cloud, for a portal with 20,000+ daily visitors.",
    role:
      "At IBM, led technical discovery with stakeholders, designed and delivered the integration, and mentored 3 junior developers.",
    solution:
      "ETL logic that merges, de-duplicates and ranks records from disparate sources, with data-quality validation on Salesforce. National Drug Code master data redesigned with an MDM, master-child model. A schema audit of 2,000+ Salesforce objects removed redundant schema with zero downtime.",
    stack: [
      { name: "Salesforce Health Cloud", status: "verified" },
      { name: "Apex & SOQL", status: "verified" },
      { name: "Python", status: "verified" },
      { name: "MySQL", status: "verified" },
      { name: "ETL & MDM", status: "verified" },
      { name: "IBM Cloud", status: "verified" },
    ],
    decisions: [
      {
        title: "One master, many sources",
        body: "A master-child model for NDC data gave pharmacy systems a single source of truth and enforced FDA standards.",
      },
      {
        title: "Merge, de-duplicate, rank",
        body: "Records from disparate databases are merged, de-duplicated and ranked before the portal sees them, so visitors get one consistent answer.",
      },
      {
        title: "Remove schema safely",
        body: "Every one of 2,000+ objects was traced to its downstream dependencies before anything was removed, which is how the clean-up shipped with zero downtime.",
      },
    ],
    security: ["Data-quality validation at the integration boundary.", "UAT owned on IBM Cloud before release."],
    tradeoffs: ["A full dependency audit is slow up front but makes destructive schema changes safe."],
    results: ["daily-visitors"],
    lessons: ["Data quality is a design problem first: the model you choose decides which defects are even possible."],
    links: [],
    confidentiality: "No client endpoints, schemas or code are shown.",
  },
  {
    id: "fullstack",
    slug: "fullstack-dotnet-react",
    index: "04",
    title: "Full-Stack .NET & React Application",
    tagline: "A modern full-stack reference application. Shown only once a real repository exists.",
    label: "In development",
    status: "pending",
    problem: "Repository and scope to be confirmed.",
    context: "Hidden from production until a real repository link is provided.",
    role: "To be confirmed.",
    solution:
      "Planned stack from the brief: ASP.NET Core Web API, Entity Framework Core, PostgreSQL or SQL Server, React, Redis, Azure and automated API tests.",
    stack: [
      { name: "ASP.NET Core", status: "pending" },
      { name: "Entity Framework Core", status: "pending" },
      { name: "PostgreSQL", status: "pending" },
      { name: "React", status: "pending" },
      { name: "Redis", status: "pending" },
      { name: "Azure", status: "pending" },
    ],
    decisions: [],
    security: [],
    tradeoffs: [],
    results: [],
    lessons: [],
    links: [],
    confidentiality: "Personal project.",
  },
];

/** The interactive diagram for project 01 (illustrative, synthetic). */
export const clinicalArchitecture: ArchNode[] = [
  {
    id: "sources",
    label: "Clinical sources",
    sub: "Upstream clinical data",
    responsibility: "Inbound clinical data from upstream systems.",
    tech: ["Source systems"],
    dataFlow: "Files and messages land in a controlled storage zone.",
    reliability: "Arrival is tracked per batch so missing or late feeds are detected.",
    security: "Encrypted in transit and at rest; access restricted to the ingestion role.",
    tradeoff: "Supporting multiple formats up front costs effort but avoids per-source special cases later.",
  },
  {
    id: "ingest",
    label: "Ingestion & validation",
    sub: "Schema + rule checks",
    responsibility: "Parse, normalise and apply structural and business-rule validation.",
    tech: ["Python", "Rule engine"],
    dataFlow: "Valid records move forward; violations are captured as structured issues.",
    reliability: "Idempotent per batch, so a re-run never duplicates results.",
    security: "Only the fields required for validation are read.",
    tradeoff: "Strict validation early means more rejections, but cheaper fixes.",
  },
  {
    id: "warehouse",
    label: "Data processing",
    sub: "Snowflake SQL + Python",
    responsibility: "Join, aggregate and reconcile data at scale for analysis.",
    tech: ["Snowflake SQL", "Python"],
    dataFlow: "Produces aggregated issue summaries for downstream steps.",
    reliability: "Transformations are versioned and reproducible.",
    security: "PHI stays in this layer and never goes to a model.",
    tradeoff: "Pushing compute to the warehouse keeps data in place rather than copying it around.",
  },
  {
    id: "orchestrate",
    label: "Orchestration",
    sub: "LangChain agents",
    responsibility: "Sequence each step with retries, timeouts and branching.",
    tech: ["LangChain"],
    dataFlow: "Passes references and status between steps, not bulk data.",
    reliability: "Exponential backoff, dead-letter handling and safe re-entry.",
    security: "Each step runs with its own least-privilege role.",
    tradeoff: "More moving parts than a single script, but every failure is visible and recoverable.",
  },
  {
    id: "ai",
    label: "AI-assisted analysis",
    sub: "Claude on Bedrock",
    responsibility: "Triage issues and draft explanations for analysts.",
    tech: ["Claude on Amazon Bedrock"],
    dataFlow: "Receives aggregated, de-identified context only.",
    reliability: "Output is schema-validated; failures fall back to rule-only results.",
    security: "Models receive aggregated data only, never PHI.",
    tradeoff: "Less specific explanations in exchange for a strict privacy boundary.",
  },
  {
    id: "review",
    label: "Human review",
    sub: "Approve · reject · edit",
    responsibility: "Analysts confirm, correct or reject AI-assisted findings.",
    tech: ["Review UI"],
    dataFlow: "Decisions are written back with reviewer and rationale.",
    reliability: "Nothing takes effect without an explicit decision.",
    security: "Reviewer identity is recorded with every decision.",
    tradeoff: "Adds latency but keeps accountability with people.",
  },
  {
    id: "audit",
    label: "Audit & monitoring",
    sub: "Logs · metrics · traces",
    responsibility: "Record every automated and human action; alert on anomalies.",
    tech: ["Structured logs", "Metrics"],
    dataFlow: "Every step emits events with a shared correlation id.",
    reliability: "Dashboards and alerts on failure rates and latency.",
    security: "Append-only audit records.",
    tradeoff: "Storing everything costs more, but answers 'why' months later.",
  },
  {
    id: "dashboard",
    label: "Engineering dashboard",
    sub: "Streamlit on AWS",
    responsibility: "One place to see issues, AI suggestions, approvals and run health.",
    tech: ["Streamlit on AWS"],
    dataFlow: "Reads summaries and decisions; never raw feeds.",
    reliability: "Read-only views degrade gracefully if a source is unavailable.",
    security: "Authenticated, role-scoped access.",
    tradeoff: "A focused internal tool over a general BI dashboard.",
  },
];
