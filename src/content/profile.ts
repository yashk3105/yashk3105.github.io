import type { Competency, Education, Interest, Metric, Role, Verification } from "@/types/content";

export const philosophy = {
  lead: "I build systems where engineering decisions have real business consequences.",
  body: [
    "For 5+ years I've built healthcare data and AI systems for Fortune 500 healthcare and life-sciences organisations, the last three at IBM. Today I architect a production agentic AI platform; before that I led two agile claims-automation teams.",
    "My work sits where software architecture, enterprise data, intelligent automation and applied AI meet. In healthcare, that intersection is unforgiving: data is fragmented, rules are complex, and every automated decision has to be explainable to someone accountable for it.",
    "So I design for the boring properties first: clear contracts between components, validation at every boundary, observable workflows, and a human in the loop wherever judgement matters. Then I make it fast.",
  ],
  principles: [
    {
      title: "Production first",
      body: "A prototype proves an idea; a system proves it every day. I design for failure modes, retries, audit trails and operability from the first diagram.",
    },
    {
      title: "Requirements into contracts",
      body: "I translate ambiguous business needs into explicit interfaces, validation rules and acceptance criteria that engineering and business teams can both read.",
    },
    {
      title: "AI with guardrails",
      body: "Models assist; governed workflows decide. Sensitive data stays inside the trust boundary, outputs are checked, and reviewers can see why a recommendation was made.",
    },
    {
      title: "Lead by unblocking",
      body: "Technical leadership is mostly removing ambiguity: crisp designs, honest tradeoffs, and a delivery cadence the whole team can rely on.",
    },
  ],
};

export const competencies: Competency[] = [
  {
    id: "ai",
    title: "Intelligent Systems & Agentic AI",
    problem:
      "Analysts spend hours on repetitive investigation that follows rules a system could apply, but the stakes are too high for an unchecked model.",
    approach:
      "Agent-assisted workflows that decompose the problem, call deterministic tools for anything verifiable, and route judgement calls to people with full context.",
    signals: ["LLM integration", "Workflow orchestration", "Human-in-the-loop", "Evaluation"],
  },
  {
    id: "architecture",
    title: "Software Architecture & Backend",
    problem:
      "Enterprise workflows span many systems, and brittle point-to-point integrations turn every change into a risk.",
    approach:
      "Well-bounded services and APIs with explicit contracts, idempotent processing, and failure handling designed in rather than bolted on.",
    signals: ["API design", "System design", "Reliability", "Integrations"],
  },
  {
    id: "data",
    title: "Enterprise Data Engineering",
    problem:
      "Clinical and operational data arrives in inconsistent shapes, and downstream decisions are only as good as the validation upstream.",
    approach:
      "Pipelines with validation as a first-class stage, traceable transformations, and data models that make quality issues visible early.",
    signals: ["Data validation", "ETL / ELT", "Data modeling", "Cloud data platforms"],
  },
  {
    id: "leadership",
    title: "Technical Leadership & Delivery",
    problem:
      "Ambitious initiatives stall when architecture, stakeholders and delivery are managed in separate conversations.",
    approach:
      "Owning the technical direction end to end: design reviews, decomposition into shippable increments, and translating progress into business terms.",
    signals: ["Architecture leadership", "Stakeholder alignment", "Delivery", "Mentoring"],
  },
];

/**
 * Employment history, from Yash's Master résumé. Yash asked for one IBM role under the
 * headline title, with no client names anywhere: engagements are described by industry.
 */
export const roles: Role[] = [
  {
    id: "ibm",
    company: "IBM",
    client: null,
    officialTitle: null,
    functionalTitle: "Technical Lead | AI Engineer | Forward Deployed Engineer",
    start: "2023-11",
    end: null,
    current: true,
    location: "Atlanta, GA",
    status: "verified",
    summary:
      "Client-embedded with Fortune 500 healthcare and life-sciences organisations: architecting production agentic AI, leading engineering teams and delivering enterprise data platforms.",
    focus: ["Agentic AI", "Amazon Bedrock (Claude)", "LangChain", "Snowflake", "Salesforce Health Cloud", "Team leadership"],
    details: [
      {
        label: "Clinical agentic AI · healthcare payer",
        items: [
          "Architected a production agentic AI platform (Claude on Amazon Bedrock) automating clinical data validation and discrepancy analysis for 10+ analysts: 80% higher productivity and $15M+ in annual budget reallocation.",
          "Designed LangChain agent orchestration for validation, exception handling and reporting, keeping PHI in the Snowflake processing layer and sending models only aggregated data.",
          "Built a Streamlit dashboard on AWS (50% better reporting efficiency) and agent auditing and observability tooling for production root-cause analysis.",
        ],
      },
      {
        label: "Health-cloud data engineering · life sciences",
        items: [
          "Delivered a cross-database integration for a patient and provider portal with 20,000+ daily visitors: ETL that merges, de-duplicates and ranks records.",
          "Audited 2,000+ Salesforce objects and removed redundant schema with zero downtime; redesigned drug master data (NDC) with an MDM model.",
          "Led technical discovery with stakeholders and mentored 3 junior developers.",
        ],
      },
      {
        label: "Claims systems · healthcare payer",
        items: [
          "Led two cross-functional agile teams (5+ engineers) delivering claims automation, eligibility and provider integration.",
          "Improved claims processing performance 40%; cut report generation time 80% and manual reporting effort 90%.",
          "Automated upcoding-fraud detection (Pandas, NumPy, AutoML), identifying about $19M in suspected improper payouts, and led migration of legacy adjudication logic to microservices on AWS.",
        ],
      },
    ],
    projects: ["clinical-agentic-ai", "workflow-automation", "enterprise-api"],
  },
  {
    id: "previous",
    company: "Fortune 500 health insurer",
    client: null,
    officialTitle: null,
    functionalTitle: "Developer Senior",
    start: "2021-06",
    end: "2023-10",
    current: false,
    location: null,
    status: "verified",
    summary:
      "Engineered Python ETL over large-scale claims data in Teradata and Oracle for adjudication and denial analytics.",
    focus: ["Python ETL", "Teradata & Oracle", "COBOL, PL/SQL, DB2", "EDI", "Tableau & Power BI"],
    details: [
      {
        label: "Work",
        items: [
          "Developed COBOL, PL/SQL and DB2 batch jobs for high-volume claims and remittances, plus EDI interfaces.",
          "Optimised Tableau and Power BI (DAX) claims dashboards for denials, inventory and auto-adjudication, cutting load times.",
          "Deployed claims anomaly detection and adjudication bots, reducing manual intervention and raising auto-adjudication.",
        ],
      },
    ],
    projects: [],
  },
];

/** Impact metrics, from the résumé. Each is tied to the engagement it came from. */
export const metrics: Metric[] = [
  {
    id: "analyst-efficiency",
    value: 80,
    suffix: "%",
    label: "Analyst productivity gain",
    kind: "efficiency",
    measures: "Productivity of the 10+ clinical analysts using the agentic AI validation platform.",
    context: "Clinical agentic AI platform, IBM.",
    projectId: "clinical-agentic-ai",
    status: "verified",
  },
  {
    id: "budget-reallocation",
    value: 15,
    prefix: "$",
    suffix: "M+",
    label: "Annual budget reallocation enabled",
    kind: "budget-reallocation",
    measures: "Annual budget the client could reallocate. This is reallocation, not savings or revenue.",
    context: "Clinical agentic AI platform, IBM.",
    projectId: "clinical-agentic-ai",
    status: "verified",
  },
  {
    id: "automation-efficiency",
    value: 50,
    suffix: "%",
    label: "Reporting efficiency gain",
    kind: "efficiency",
    measures: "Reporting efficiency after the Streamlit summary and issue-report dashboard.",
    context: "Clinical agentic AI platform, IBM.",
    projectId: "clinical-agentic-ai",
    status: "verified",
  },
  {
    id: "claims-performance",
    value: 40,
    suffix: "%",
    label: "Faster claims processing",
    kind: "efficiency",
    measures: "Claims processing performance after cutting latency in data retrieval and validation.",
    context: "Claims systems, IBM.",
    projectId: "workflow-automation",
    status: "verified",
  },
  {
    id: "manual-reporting",
    value: 90,
    suffix: "%",
    label: "Less manual reporting effort",
    kind: "efficiency",
    measures: "Manual reporting effort removed by automating reports with Python.",
    context: "Claims systems, IBM.",
    projectId: "workflow-automation",
    status: "verified",
  },
  {
    id: "daily-visitors",
    value: 20000,
    suffix: "+",
    label: "Daily portal visitors",
    kind: "scale",
    measures: "Daily visitors to the patient and provider portal the integration served.",
    context: "Scale indicator, not a business outcome. Life-sciences engagement, IBM.",
    projectId: "enterprise-api",
    status: "verified",
  },
];

export const education: Education[] = [
  {
    id: "gsu",
    school: "Georgia State University",
    degree: "Master of Science in Information Systems",
    focus: "Concentration in Big Data Analytics",
    dates: "May 2022",
    status: "verified",
  },
  {
    id: "srm",
    school: "SRM University",
    degree: "Bachelor of Technology, Computer Science and Engineering",
    focus: null,
    dates: "Dec 2018",
    status: "verified",
  },
];

export const recognition: Array<{ id: string; title: string; body: string; status: Verification }> = [
  {
    id: "toastmasters",
    title: "Six-time Best Speaker, Toastmasters",
    body: "Recognised six times as Best Speaker.",
    status: "verified",
  },
  {
    id: "deadlift",
    title: "State-level deadlifting champion",
    body: "Competitive powerlifting.",
    status: "verified",
  },
];

/** Interests from the résumé. Others from the brief stay hidden until confirmed. */
export const interests: Interest[] = [
  {
    id: "powerlifting",
    title: "Powerlifting",
    trait: "Discipline",
    body: "State-level deadlifting champion. Progress comes in small, honest increments, the same way reliable systems are built.",
    status: "verified",
  },
  {
    id: "speaking",
    title: "Public speaking",
    trait: "Communication",
    body: "Six-time Best Speaker at Toastmasters. Turning complex ideas into a story a room can follow.",
    status: "verified",
  },
  {
    id: "diving",
    title: "Scuba diving",
    trait: "Curiosity",
    body: "PADI Open Water Diver. Exploring unfamiliar terrain with careful preparation.",
    status: "verified",
  },
  {
    id: "running",
    title: "Running & endurance",
    trait: "Resilience",
    body: "Long efforts reward pacing and consistency over bursts of intensity.",
    status: "pending",
  },
  {
    id: "tennis",
    title: "Tennis",
    trait: "Adaptability",
    body: "Reading the opponent and adjusting strategy point by point.",
    status: "pending",
  },
  {
    id: "reading",
    title: "Reading & learning",
    trait: "Growth",
    body: "Continuous learning across engineering, leadership and beyond.",
    status: "pending",
  },
];
