/**
 * "Inside the Architecture" — deterministic, synthetic simulations for teaching.
 * These are generic reference architectures, NOT representations of any employer system.
 */

export type LabNodeKind = "client" | "service" | "data" | "ai" | "queue" | "observe" | "human";

export interface LabNode {
  id: string;
  label: string;
  kind: LabNodeKind;
  x: number; // 0..100 (percent of the canvas width)
  y: number; // 0..100 (percent of the canvas height)
  purpose: string;
  scaling: string;
  errors: string;
  security: string;
  observability: string;
}

export interface LabEdge {
  from: string;
  to: string;
  label?: string;
}

export type StepState = "active" | "fail" | "retry" | "fallback" | "log" | "human" | "ok";

export interface SimStep {
  node: string;
  state: StepState;
  t: string; // synthetic timestamp, e.g. "+120ms"
  message: string;
}

export interface FailureScenario {
  id: string;
  label: string;
  summary: string;
  steps: SimStep[];
}

export interface LabSystem {
  id: string;
  label: string;
  tagline: string;
  nodes: LabNode[];
  edges: LabEdge[];
  failures: FailureScenario[];
}

export const labSystems: LabSystem[] = [
  {
    id: "ai-workflow",
    label: "AI Workflow",
    tagline: "An agent-assisted review workflow with a privacy boundary and human approval.",
    nodes: [
      { id: "request", label: "Case queue", kind: "queue", x: 8, y: 50, purpose: "Holds work items awaiting AI-assisted triage.", scaling: "Consumers scale with queue depth.", errors: "Poison messages move to a dead-letter queue after N attempts.", security: "Items carry references, not raw records.", observability: "Queue depth and age of oldest item are alerting signals." },
      { id: "context", label: "Context builder", kind: "service", x: 25, y: 50, purpose: "Assembles de-identified, aggregated context for the model.", scaling: "Stateless; horizontally scalable.", errors: "Missing inputs short-circuit to rule-only handling.", security: "The privacy boundary: strips identifiers before anything leaves.", observability: "Logs which fields were included, never their values." },
      { id: "llm", label: "LLM gateway", kind: "ai", x: 45, y: 22, purpose: "Single egress point to the model provider with policy enforcement.", scaling: "Rate-limited per tenant; concurrency capped.", errors: "Timeouts retry with jittered backoff; then fall back.", security: "Allow-listed prompts and tools; credentials held server-side.", observability: "Latency, token use and error rate per call." },
      { id: "rules", label: "Rule engine", kind: "service", x: 45, y: 78, purpose: "Deterministic checks that are always run and always trusted.", scaling: "Pure functions; trivially parallel.", errors: "Rule failures are bugs and page the owning team.", security: "No external calls.", observability: "Per-rule hit counts." },
      { id: "validator", label: "Output validator", kind: "service", x: 66, y: 50, purpose: "Schema-checks model output and merges it with rule results.", scaling: "Stateless.", errors: "Invalid output is discarded; rule results stand alone.", security: "Model output is treated as untrusted input.", observability: "Rejection rate is a model-quality signal." },
      { id: "reviewer", label: "Human review", kind: "human", x: 92, y: 50, purpose: "An analyst approves, edits or rejects the recommendation.", scaling: "Prioritised work lists keep reviewers on the highest-value items.", errors: "Unreviewed items escalate after an SLA.", security: "Decisions are attributed to an authenticated reviewer.", observability: "Time-to-decision and override rate." },
      { id: "audit", label: "Audit log", kind: "observe", x: 80, y: 90, purpose: "Append-only record of every step and decision.", scaling: "Partitioned by date.", errors: "Writes are retried; workflow blocks if audit is unavailable.", security: "Immutable; read access is itself audited.", observability: "Correlation id ties all events for an item together." },
    ],
    edges: [
      { from: "request", to: "context" },
      { from: "context", to: "llm", label: "de-identified" },
      { from: "context", to: "rules" },
      { from: "llm", to: "validator" },
      { from: "rules", to: "validator" },
      { from: "validator", to: "reviewer" },
      { from: "validator", to: "audit" },
      { from: "reviewer", to: "audit" },
    ],
    failures: [
      {
        id: "llm-timeout",
        label: "Model API timeout",
        summary: "The model provider stops responding. The workflow retries, then degrades to rule-only results instead of failing the item.",
        steps: [
          { node: "request", state: "active", t: "+0ms", message: "Item #A-1042 (synthetic) dequeued." },
          { node: "context", state: "ok", t: "+18ms", message: "Context built: 6 aggregated fields, 0 identifiers." },
          { node: "rules", state: "ok", t: "+25ms", message: "Rule engine: 3 issues found." },
          { node: "llm", state: "fail", t: "+3,025ms", message: "Timeout after 3,000 ms." },
          { node: "audit", state: "log", t: "+3,026ms", message: "event=llm.timeout attempt=1 corr=7f3c" },
          { node: "llm", state: "retry", t: "+3,430ms", message: "Retry 1 after 400 ms jittered backoff." },
          { node: "llm", state: "fail", t: "+6,430ms", message: "Timeout again. Retry budget exhausted." },
          { node: "validator", state: "fallback", t: "+6,432ms", message: "Fallback: rule-only result, flagged 'AI summary unavailable'." },
          { node: "reviewer", state: "human", t: "+6,440ms", message: "Routed to reviewer with rule findings only." },
          { node: "audit", state: "log", t: "+6,441ms", message: "event=fallback.rule_only corr=7f3c" },
        ],
      },
      {
        id: "bad-output",
        label: "Malformed model output",
        summary: "The model returns output that fails schema validation. It is discarded, never shown as fact.",
        steps: [
          { node: "context", state: "ok", t: "+15ms", message: "Context built." },
          { node: "llm", state: "ok", t: "+1,210ms", message: "Model responded." },
          { node: "validator", state: "fail", t: "+1,214ms", message: "Schema check failed: 'severity' not in allowed set." },
          { node: "audit", state: "log", t: "+1,215ms", message: "event=output.rejected reason=schema corr=91aa" },
          { node: "validator", state: "fallback", t: "+1,216ms", message: "Rule-only result used." },
          { node: "reviewer", state: "human", t: "+1,220ms", message: "Reviewer sees rule findings and a 'model output rejected' note." },
        ],
      },
      {
        id: "pii-detected",
        label: "Identifier in context",
        summary: "A field that looks like an identifier reaches the context builder. The privacy boundary blocks the call entirely.",
        steps: [
          { node: "context", state: "fail", t: "+12ms", message: "Pattern check matched an identifier-like value." },
          { node: "audit", state: "log", t: "+13ms", message: "event=privacy.block field=notes corr=c210 (value not logged)" },
          { node: "rules", state: "ok", t: "+20ms", message: "Rule engine runs as normal." },
          { node: "reviewer", state: "human", t: "+30ms", message: "Item routed for manual review; data owner notified." },
        ],
      },
    ],
  },
  {
    id: "data-pipeline",
    label: "Data Pipeline",
    tagline: "Batch ingestion with validation as a first-class stage.",
    nodes: [
      { id: "landing", label: "Landing zone", kind: "data", x: 8, y: 50, purpose: "Raw files arrive in object storage.", scaling: "Effectively unlimited.", errors: "Unexpected files are quarantined.", security: "Write-only for producers; encrypted at rest.", observability: "Arrival events per source." },
      { id: "trigger", label: "Event trigger", kind: "queue", x: 26, y: 50, purpose: "Starts a run when a complete batch arrives.", scaling: "One run per batch.", errors: "Duplicate events are deduplicated by batch id.", security: "Scoped to the landing prefix.", observability: "Trigger latency." },
      { id: "transform", label: "Transform", kind: "service", x: 46, y: 30, purpose: "Parse and normalise into a canonical model.", scaling: "Partitioned by file.", errors: "Failed partitions retry independently.", security: "Reads only required columns.", observability: "Rows in vs rows out." },
      { id: "dq", label: "Quality gate", kind: "service", x: 46, y: 72, purpose: "Completeness, validity and consistency checks.", scaling: "Pushed down to the warehouse.", errors: "Threshold breaches stop promotion.", security: "No data leaves the warehouse.", observability: "Pass rate per rule." },
      { id: "warehouse", label: "Warehouse", kind: "data", x: 68, y: 50, purpose: "Validated, modelled data for analysis.", scaling: "Separate compute per workload.", errors: "Promotion is atomic: all or nothing.", security: "Role-based access, masking on sensitive columns.", observability: "Freshness per table." },
      { id: "consumers", label: "Reports & apps", kind: "client", x: 90, y: 50, purpose: "Dashboards and downstream services.", scaling: "Cached aggregates.", errors: "Show last-good data with a freshness banner.", security: "Least-privilege views.", observability: "Query latency." },
      { id: "monitor", label: "Monitoring", kind: "observe", x: 68, y: 88, purpose: "Run history, alerts and lineage.", scaling: "—", errors: "Alerts route to on-call.", security: "—", observability: "The observer itself." },
    ],
    edges: [
      { from: "landing", to: "trigger" },
      { from: "trigger", to: "transform" },
      { from: "transform", to: "dq" },
      { from: "dq", to: "warehouse", label: "promote" },
      { from: "warehouse", to: "consumers" },
      { from: "dq", to: "monitor" },
      { from: "warehouse", to: "monitor" },
    ],
    failures: [
      {
        id: "dq-breach",
        label: "Quality threshold breach",
        summary: "A batch fails validation. Nothing is promoted, consumers keep last-good data, and an owner is paged.",
        steps: [
          { node: "landing", state: "active", t: "02:00:00", message: "Batch 2026-12-05 (synthetic) complete: 4 files." },
          { node: "transform", state: "ok", t: "02:03:12", message: "1,000,000 rows normalised." },
          { node: "dq", state: "fail", t: "02:04:40", message: "Completeness 91.2% < 99% threshold on 'encounter_date'." },
          { node: "monitor", state: "log", t: "02:04:41", message: "alert=dq.breach severity=high batch=2026-12-05" },
          { node: "warehouse", state: "fallback", t: "02:04:41", message: "Promotion skipped. Yesterday's data remains current." },
          { node: "consumers", state: "fallback", t: "02:04:42", message: "Freshness banner: 'data as of Dec 4'." },
          { node: "monitor", state: "human", t: "02:10:00", message: "Data owner acknowledges; upstream fix requested." },
        ],
      },
      {
        id: "partial-failure",
        label: "One partition fails",
        summary: "One file fails to parse. Only that partition retries; the others are not reprocessed.",
        steps: [
          { node: "transform", state: "fail", t: "02:01:30", message: "Partition 3/4: parse error at line 88,120." },
          { node: "monitor", state: "log", t: "02:01:31", message: "event=partition.failed p=3 attempt=1" },
          { node: "transform", state: "retry", t: "02:02:31", message: "Retry partition 3 only." },
          { node: "transform", state: "ok", t: "02:03:05", message: "Partition 3 succeeded on retry (transient read error)." },
          { node: "dq", state: "ok", t: "02:04:10", message: "All checks pass." },
          { node: "warehouse", state: "ok", t: "02:04:20", message: "Atomic promotion complete." },
        ],
      },
    ],
  },
  {
    id: "backend-api",
    label: "Backend API",
    tagline: "A request path with caching, circuit breaking and graceful degradation.",
    nodes: [
      { id: "client", label: "Consumer", kind: "client", x: 8, y: 50, purpose: "Web or service consumer.", scaling: "—", errors: "Retries only idempotent requests.", security: "Authenticates with short-lived tokens.", observability: "Real-user latency." },
      { id: "gateway", label: "API gateway", kind: "service", x: 27, y: 50, purpose: "Auth, rate limiting and routing.", scaling: "Managed, autoscaling.", errors: "429 with Retry-After on overload.", security: "Token validation, request size limits.", observability: "Request id assigned here." },
      { id: "service", label: "Service", kind: "service", x: 48, y: 50, purpose: "Business logic behind a versioned contract.", scaling: "Stateless replicas.", errors: "Timeouts on every dependency; circuit breaker.", security: "Input validation at the boundary.", observability: "RED metrics and traces." },
      { id: "cache", label: "Cache", kind: "data", x: 68, y: 22, purpose: "Hot reads with bounded staleness.", scaling: "Clustered.", errors: "Cache miss falls through to the database.", security: "No sensitive payloads cached.", observability: "Hit ratio." },
      { id: "db", label: "Database", kind: "data", x: 68, y: 78, purpose: "System of record.", scaling: "Read replicas; connection pooling.", errors: "Retries on transient errors only.", security: "Encrypted; least-privilege accounts.", observability: "Slow-query log." },
      { id: "downstream", label: "Partner API", kind: "service", x: 90, y: 50, purpose: "External dependency.", scaling: "Outside our control.", errors: "Circuit breaker and fallback.", security: "Outbound allow-list.", observability: "Dependency SLOs." },
      { id: "traces", label: "Tracing", kind: "observe", x: 48, y: 90, purpose: "Distributed traces across hops.", scaling: "Sampled.", errors: "—", security: "Payloads redacted.", observability: "End-to-end view." },
    ],
    edges: [
      { from: "client", to: "gateway" },
      { from: "gateway", to: "service" },
      { from: "service", to: "cache" },
      { from: "service", to: "db" },
      { from: "service", to: "downstream" },
      { from: "service", to: "traces" },
    ],
    failures: [
      {
        id: "api-timeout",
        label: "API timeout",
        summary: "The partner API slows down. Bounded retries, then the circuit opens and cached data is served.",
        steps: [
          { node: "client", state: "active", t: "+0ms", message: "GET /v1/summary (synthetic)" },
          { node: "gateway", state: "ok", t: "+4ms", message: "Authenticated; request id r-58e1." },
          { node: "service", state: "active", t: "+6ms", message: "Calling partner API (timeout 800 ms)." },
          { node: "downstream", state: "fail", t: "+806ms", message: "Timeout." },
          { node: "traces", state: "log", t: "+807ms", message: "span=partner.call status=timeout r-58e1" },
          { node: "downstream", state: "retry", t: "+1,010ms", message: "Retry 1 (idempotent GET), 200 ms backoff." },
          { node: "downstream", state: "fail", t: "+1,810ms", message: "Timeout. Circuit breaker opens for 30 s." },
          { node: "cache", state: "fallback", t: "+1,812ms", message: "Serve cached summary (age 4 min) with stale=true." },
          { node: "client", state: "ok", t: "+1,815ms", message: "200 OK, degraded response." },
          { node: "traces", state: "human", t: "+5m", message: "Error budget alert; on-call engineer investigates partner status." },
        ],
      },
      {
        id: "db-overload",
        label: "Database overload",
        summary: "A traffic spike saturates the database. Load shedding protects the system of record.",
        steps: [
          { node: "client", state: "active", t: "+0ms", message: "Traffic spike: 5× baseline (synthetic)." },
          { node: "db", state: "fail", t: "+40ms", message: "Connection pool exhausted." },
          { node: "service", state: "fallback", t: "+41ms", message: "Reads served from cache; writes queued." },
          { node: "gateway", state: "retry", t: "+42ms", message: "Rate limit tightened; 429 + Retry-After for burst traffic." },
          { node: "traces", state: "log", t: "+43ms", message: "alert=db.saturation" },
          { node: "db", state: "ok", t: "+90s", message: "Pool recovers as load sheds." },
        ],
      },
    ],
  },
  {
    id: "cloud",
    label: "Cloud Infrastructure",
    tagline: "Event-driven serverless processing with orchestration and dead-letter handling.",
    nodes: [
      { id: "storage", label: "Object storage", kind: "data", x: 8, y: 50, purpose: "Durable input and output storage.", scaling: "Unlimited.", errors: "Versioning protects against overwrite.", security: "Bucket policies; encryption.", observability: "Access logs." },
      { id: "events", label: "Event bus", kind: "queue", x: 26, y: 50, purpose: "Routes object-created events.", scaling: "Managed.", errors: "Failed deliveries retried, then dead-lettered.", security: "Scoped rules.", observability: "Delivery metrics." },
      { id: "sfn", label: "State machine", kind: "service", x: 46, y: 50, purpose: "Orchestrates functions with retries and branching.", scaling: "Many concurrent executions.", errors: "Retry policy per step; catch to error path.", security: "Execution role per workflow.", observability: "Execution history." },
      { id: "fn", label: "Functions", kind: "service", x: 66, y: 25, purpose: "Short, single-purpose compute steps.", scaling: "Concurrency limits per function.", errors: "Idempotent handlers.", security: "Least-privilege roles.", observability: "Structured logs." },
      { id: "etl", label: "Batch ETL job", kind: "service", x: 66, y: 75, purpose: "Heavy transformations.", scaling: "Worker count per job.", errors: "Job bookmarks avoid reprocessing.", security: "Private networking.", observability: "Job metrics." },
      { id: "dlq", label: "Dead-letter queue", kind: "queue", x: 88, y: 50, purpose: "Holds events that could not be processed.", scaling: "—", errors: "Redrive after fix.", security: "Encrypted.", observability: "DLQ depth alarm." },
      { id: "alarms", label: "Alarms", kind: "observe", x: 46, y: 90, purpose: "Metrics, alarms and dashboards.", scaling: "—", errors: "Pages on-call.", security: "—", observability: "Single pane." },
    ],
    edges: [
      { from: "storage", to: "events" },
      { from: "events", to: "sfn" },
      { from: "sfn", to: "fn" },
      { from: "sfn", to: "etl" },
      { from: "fn", to: "dlq" },
      { from: "sfn", to: "alarms" },
    ],
    failures: [
      {
        id: "throttle",
        label: "Function throttling",
        summary: "A burst exceeds concurrency. The state machine retries with backoff; persistent failures go to the dead-letter queue.",
        steps: [
          { node: "storage", state: "active", t: "+0s", message: "500 objects created (synthetic burst)." },
          { node: "events", state: "ok", t: "+1s", message: "500 events routed." },
          { node: "sfn", state: "active", t: "+1s", message: "500 executions started." },
          { node: "fn", state: "fail", t: "+2s", message: "Throttled: concurrency limit 100 reached." },
          { node: "sfn", state: "retry", t: "+4s", message: "Retry with backoff 2s, 4s, 8s." },
          { node: "fn", state: "ok", t: "+20s", message: "496 executions succeed." },
          { node: "dlq", state: "fallback", t: "+30s", message: "4 events dead-lettered after max attempts." },
          { node: "alarms", state: "log", t: "+31s", message: "alarm=dlq.depth>0" },
          { node: "dlq", state: "human", t: "+15m", message: "Engineer inspects, fixes input, redrives 4 events." },
        ],
      },
    ],
  },
];
