import type { Skill, SkillDomain } from "@/types/content";

export const domains: Array<{ id: SkillDomain; label: string; blurb: string }> = [
  { id: "ai", label: "AI & Automation", blurb: "Agentic workflows, LLM integration and evaluation." },
  { id: "backend", label: "Programming & Backend", blurb: "Languages, services and APIs." },
  { id: "data", label: "Data Engineering", blurb: "Pipelines, validation and modeling." },
  { id: "cloud", label: "Cloud & Infrastructure", blurb: "Serverless orchestration and delivery." },
  { id: "architecture", label: "Architecture", blurb: "Designing for reliability and scale." },
  { id: "frontend", label: "Frontend & Apps", blurb: "Interfaces for analysts and users." },
];

/**
 * Skills come from the brief. Items the brief qualified ("where supported by my
 * experience", "only if verified") are marked "pending".
 * `usage` describes the context the brief associates with each skill; no proficiency
 * ratings are shown anywhere on the site.
 */
const s = (
  id: string,
  name: string,
  domain: SkillDomain,
  what: string,
  usage: string,
  projects: string[] = [],
  status: Skill["status"] = "provided",
): Skill => ({ id, name, domain, what, usage, projects, status });

export const skills: Skill[] = [
  // AI
  s("agentic-ai", "Agentic AI", "ai", "Systems where a model plans steps and calls tools to reach a goal.", "Core of the clinical agentic AI platform: agents assist with investigation while governed tools and reviewers make decisions.", ["clinical-agentic-ai"]),
  s("genai", "Generative AI", "ai", "Models that generate text or structured output from instructions and context.", "Applied to summarising and explaining validation findings for analysts.", ["clinical-agentic-ai"]),
  s("llm-integration", "LLM Integration", "ai", "Connecting language models to applications through APIs, with context and output handling.", "Integrating models into enterprise workflows behind a privacy boundary that keeps patient-level data out of prompts.", ["clinical-agentic-ai"]),
  s("orchestration-ai", "Agent Orchestration", "ai", "Coordinating multiple model-driven steps, tools and state toward a goal.", "LangChain orchestration of agents for validation, exception handling and report generation.", ["clinical-agentic-ai"]),
  s("langchain", "LangChain", "ai", "A framework for building LLM applications and agents.", "Orchestrates the clinical platform's validation, exception-handling and reporting agents.", ["clinical-agentic-ai"]),
  s("automl", "AutoML", "ai", "Automated model selection and training.", "Upcoding-fraud detection with Pandas and NumPy that identified about $19M in suspected improper payouts.", ["workflow-automation"]),
  s("prompt-engineering", "Prompt Engineering", "ai", "Designing instructions and context so models behave predictably.", "Structured prompts with constrained output formats that downstream code can validate.", ["clinical-agentic-ai"]),
  s("ai-eval", "Agent Observability", "ai", "Tracing what agents did, what they produced and where they failed.", "Agent auditing and observability tooling that traces execution, results and failures for production root-cause analysis.", ["clinical-agentic-ai"]),

  // Backend
  s("python", "Python", "backend", "General-purpose language and the default for data and AI work.", "Primary language for data validation, orchestration logic and AI integration.", ["clinical-agentic-ai", "workflow-automation"]),
  s("sql", "SQL", "backend", "The language of relational data.", "Querying and validating large clinical datasets in the warehouse.", ["clinical-agentic-ai", "workflow-automation"]),
  s("typescript", "TypeScript", "backend", "JavaScript with static types, for safer large codebases.", "Typed application and tooling code, including this portfolio.", []),
  s("javascript", "JavaScript", "backend", "The language of the web platform.", "Web application development.", []),
  s("java", "Java", "backend", "A typed, general-purpose language widely used for enterprise backends.", "Listed on the résumé among Yash's languages.", []),
  s("apis", "APIs & Backend Services", "backend", "Interfaces that let systems exchange data and trigger work reliably.", "Enterprise integrations and backend services in healthcare environments.", ["enterprise-api", "clinical-agentic-ai"]),

  // Data
  s("snowflake", "Snowflake", "data", "A cloud data warehouse that separates storage and compute.", "SQL and Python pipelines that flag data inconsistencies for the clinical AI agents, while keeping PHI inside the processing layer; also part of the claims clinical editing framework.", ["clinical-agentic-ai", "workflow-automation"]),
  s("teradata", "Teradata", "data", "An enterprise data warehouse for large analytical workloads.", "SQL tuning and indexing that made claims report generation much faster; Python ETL over large-scale claims data.", ["workflow-automation"]),
  s("databricks", "Databricks", "data", "A lakehouse platform for large-scale data processing.", "Part of the clinical editing framework enhanced for claims.", ["workflow-automation"]),
  s("mdm", "Master Data Management", "data", "Keeping one trusted master record for shared business entities.", "Redesigned National Drug Code master data with a master-child model, fixing data-quality defects in pharmacy systems.", ["enterprise-api"]),
  s("postgresql", "PostgreSQL", "data", "An open-source relational database.", "Listed on the résumé alongside Oracle, DB2, MySQL and Teradata.", []),
  s("data-validation", "Data Validation", "data", "Automated checks that data meets structural and business rules.", "The central problem of the clinical platform: rule-based validation at scale with traceable results.", ["clinical-agentic-ai", "workflow-automation"]),
  s("etl", "ETL / ELT", "data", "Extracting, transforming and loading data between systems.", "Moving and reshaping clinical and operational data into validated, queryable form.", ["clinical-agentic-ai", "workflow-automation"]),
  s("data-modeling", "Data Modeling", "data", "Designing how data is structured so it is correct and easy to query.", "Shaping validation results and audit records so issues are easy to trace.", ["clinical-agentic-ai"]),
  s("pipelines", "Data Pipelines", "data", "Repeatable, automated flows that move data through processing stages.", "Building ingestion-to-report flows for automated validation.", ["workflow-automation"]),

  // Cloud
  s("aws", "AWS", "cloud", "Amazon's cloud platform.", "Bedrock for the clinical AI platform, a Streamlit dashboard on AWS, and S3, EMR, Glue and SNS for the claims clinical editing framework.", ["clinical-agentic-ai", "workflow-automation"]),
  s("bedrock", "Amazon Bedrock", "ai", "AWS's managed service for foundation models.", "Runs Claude for the production clinical agentic AI platform.", ["clinical-agentic-ai"]),
  s("lambda", "AWS Lambda", "cloud", "Serverless functions that run on demand.", "Listed for event-driven processing steps.", ["clinical-agentic-ai"], "pending"),
  s("step-functions", "AWS Step Functions", "cloud", "Managed state machines for multi-step workflows.", "Listed for workflow orchestration with retries and branching.", ["clinical-agentic-ai"], "pending"),
  s("s3", "Amazon S3", "cloud", "Durable object storage.", "Part of the claims clinical editing framework on AWS.", ["workflow-automation"]),
  s("glue", "AWS Glue", "cloud", "Managed ETL and data catalog service.", "Part of the claims clinical editing framework on AWS.", ["workflow-automation"]),
  s("cicd", "CI/CD", "cloud", "Automated build, test and deployment pipelines.", "Automated quality gates; this portfolio ships through GitHub Actions.", []),
  s("monitoring", "Cloud Monitoring", "cloud", "Metrics, logs and alerts for running systems.", "Operational monitoring for automated workflows.", ["workflow-automation"]),

  // Frontend
  s("react", "React", "frontend", "A library for building component-based user interfaces.", "Web application development, including this portfolio.", []),
  s("nextjs", "Next.js", "frontend", "A React framework for production web apps.", "This portfolio is a statically exported Next.js app.", []),
  s("streamlit", "Streamlit", "frontend", "A Python framework for data applications.", "A dashboard on AWS giving analysts one-click summaries and issue reports, for the clinical AI platform.", ["clinical-agentic-ai"]),
  s("salesforce", "Salesforce Health Cloud", "frontend", "Salesforce's platform for healthcare and life-sciences data.", "Cross-database integration and data-quality validation for a life-sciences patient and provider portal, with Apex and SOQL.", ["enterprise-api"]),
  s("bi", "Tableau & Power BI", "frontend", "Business-intelligence dashboards.", "Optimised claims dashboards (denials, inventory, auto-adjudication), cutting load times.", []),
  s("webapps", "Web Application Development", "frontend", "Building complete, user-facing web applications.", "Enterprise and personal web applications.", ["enterprise-api"]),

  // Architecture
  s("distributed", "Distributed Systems", "architecture", "Systems whose components run on multiple machines and must coordinate.", "Designing workflows across cloud services where any step can fail independently.", ["clinical-agentic-ai"]),
  s("system-design", "System Design", "architecture", "Choosing components, boundaries and data flows to meet requirements.", "End-to-end architecture of AI-assisted data platforms.", ["clinical-agentic-ai", "enterprise-api"]),
  s("security", "Security", "architecture", "Protecting data and systems from misuse.", "Privacy-first design for healthcare data, least-privilege access and controlled model boundaries.", ["clinical-agentic-ai"]),
  s("observability", "Observability", "architecture", "Understanding a system's behaviour from its logs, metrics and traces.", "Audit logs and monitoring as first-class components of every workflow.", ["clinical-agentic-ai", "workflow-automation"]),
  s("reliability", "Reliability", "architecture", "Keeping systems correct and available under failure.", "Retries, idempotency and fallbacks designed into orchestration.", ["clinical-agentic-ai", "workflow-automation"]),
  s("integrations", "API Integrations", "architecture", "Connecting independent systems through stable interfaces.", "Enterprise API and cloud integrations.", ["enterprise-api", "clinical-agentic-ai"]),
  s("hitl", "Human-in-the-Loop", "architecture", "Workflows where people review automated output.", "Agents produce summaries and issue reports; analysts act on them.", ["clinical-agentic-ai"]),
];
