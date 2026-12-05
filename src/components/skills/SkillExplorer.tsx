"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { domains, skills as allSkills } from "@/content/skills";
import { projects } from "@/content/projects";
import { SHOW_PENDING, visible } from "@/lib/visibility";
import type { SkillDomain } from "@/types/content";
import { PendingBadge } from "@/components/ui/PendingBadge";
import { cn } from "@/lib/utils";

type Filter = SkillDomain | "all";

const domainColor: Record<SkillDomain, string> = {
  ai: "#a78bfa",
  backend: "#fbbf24",
  data: "#34d399",
  cloud: "#60a5fa",
  architecture: "#f472b6",
  frontend: "#22d3ee",
};

const SYMBOLS: Record<string, string> = {
  "Agentic AI": "Ag", "Generative AI": "Gn", "LLM Integration": "Ll", "Workflow Orchestration": "Wo",
  "Prompt Engineering": "Pr", "AI Evaluation & Monitoring": "Ev", Python: "Py", SQL: "Sq", TypeScript: "Ts",
  JavaScript: "Js", "C# / .NET": "Cs", "APIs & Backend Services": "Ap", Snowflake: "Sf", PostgreSQL: "Pg",
  "Data Validation": "Dv", "ETL / ELT": "Et", "Data Modeling": "Dm", "Data Pipelines": "Dp", AWS: "Aw",
  "AWS Lambda": "La", "AWS Step Functions": "Sn", "Amazon S3": "S3", "AWS Glue": "Gl", "CI/CD": "Ci",
  "Cloud Monitoring": "Cm", React: "Re", "Next.js": "Nx", Streamlit: "St", "Web Application Development": "Wa",
  "Distributed Systems": "Ds", "System Design": "Sd", Security: "Se", Observability: "Os", Reliability: "Rl",
  "API Integrations": "In", "Human-in-the-Loop": "Hl", "Agent Orchestration": "Ao", LangChain: "Lc", AutoML: "Am", "Agent Observability": "Ob",
  "Amazon Bedrock": "Br", Java: "Jv", Teradata: "Td", Databricks: "Db", "Master Data Management": "Md",
  "Salesforce Health Cloud": "Hc", "Tableau & Power BI": "Bi",
};

export function symbolFor(name: string): string {
  if (SYMBOLS[name]) return SYMBOLS[name];
  const words = name.replace(/[^A-Za-z ]/g, " ").trim().split(/\s+/);
  if (words.length > 1 && words[1].length > 1) return words[0][0].toUpperCase() + words[1][0].toLowerCase();
  return words[0][0].toUpperCase() + (words[0][1] ?? "").toLowerCase();
}

export function SkillExplorer({ showPending = SHOW_PENDING }: { showPending?: boolean }) {
  const skills = useMemo(() => visible(allSkills, showPending), [showPending]);
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedId, setSelectedId] = useState<string>(skills.find((s) => s.id === "agentic-ai")?.id ?? skills[0]?.id);

  const shown = filter === "all" ? skills : skills.filter((s) => s.domain === filter);
  const selected = skills.find((s) => s.id === selectedId) ?? shown[0];
  const relatedProjects = selected
    ? visible(projects, showPending).filter((p) => selected.projects.includes(p.id))
    : [];

  const domainOf = (d: SkillDomain) => domains.find((x) => x.id === d)!;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
      <div>
        <div role="toolbar" aria-label="Filter skills by domain" className="mb-5 flex flex-wrap gap-2">
          {(["all", ...domains.map((d) => d.id)] as Filter[]).map((f) => {
            const count = f === "all" ? skills.length : skills.filter((s) => s.domain === f).length;
            if (!count) return null;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  filter === f
                    ? "border-fg bg-fg text-bg"
                    : "border-line bg-surface text-muted hover:border-line-strong hover:text-fg",
                )}
              >
                {f !== "all" && (
                  <span className="mr-1.5 inline-block h-2 w-2 rounded-full" data-domain-bar style={{ background: domainColor[f] }} aria-hidden />
                )}
                {f === "all" ? "All" : domainOf(f).label}
                <span className="ml-1.5 font-mono text-[10px] opacity-60">{count}</span>
              </button>
            );
          })}
        </div>

        <p className="mb-3 font-mono text-[11px] text-subtle" aria-hidden>
          Tip: use arrow keys, or type a letter to jump.
        </p>
        <ul
          className="grid grid-cols-3 gap-2 rounded-3xl border border-line bg-surface/50 p-3 sm:grid-cols-4 sm:p-4 xl:grid-cols-5"
          aria-label="Skills"
          onKeyDown={(e) => {
            const i = shown.findIndex((x) => x.id === selected?.id);
            const cols = window.innerWidth >= 1280 ? 5 : window.innerWidth >= 640 ? 4 : 3;
            let next = -1;
            if (e.key === "ArrowRight") next = Math.min(shown.length - 1, i + 1);
            else if (e.key === "ArrowLeft") next = Math.max(0, i - 1);
            else if (e.key === "ArrowDown") next = Math.min(shown.length - 1, i + cols);
            else if (e.key === "ArrowUp") next = Math.max(0, i - cols);
            else if (/^[a-z]$/i.test(e.key)) {
              const k = e.key.toLowerCase();
              const order = [...shown.slice(i + 1), ...shown.slice(0, i + 1)];
              const hit = order.find((x) => x.name.toLowerCase().startsWith(k));
              if (hit) next = shown.indexOf(hit);
            }
            if (next >= 0) {
              e.preventDefault();
              setSelectedId(shown[next].id);
              (e.currentTarget.querySelectorAll("button")[next] as HTMLButtonElement | undefined)?.focus();
            }
          }}
        >
          {shown.map((s, n) => {
            const active = selected?.id === s.id;
            const col = domainColor[s.domain];
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(s.id)}
                  aria-pressed={active}
                  aria-controls="skill-detail"
                  title={s.name}
                  data-domain-color
                  style={{ ["--c" as string]: col }}
                  className={cn(
                    "group relative flex aspect-square w-full flex-col justify-between overflow-hidden rounded-xl border bg-surface-2 p-2.5 text-left transition-all duration-300 [transition-timing-function:var(--ease-spring)] sm:p-3",
                    active
                      ? "-translate-y-1 border-[var(--c)] shadow-[0_0_0_3px_color-mix(in_oklab,var(--c)_25%,transparent),0_18px_40px_-16px_var(--c)]"
                      : "border-line hover:-translate-y-1 hover:border-line-strong",
                  )}
                >
                  <span className="absolute inset-x-0 top-0 h-1" data-domain-bar style={{ background: col }} aria-hidden />
                  <span className="font-mono text-[10px] text-subtle" aria-hidden>
                    {n + 1}
                  </span>
                  <span aria-hidden className={cn("font-mono text-2xl font-medium leading-none sm:text-[1.7rem]", active && "text-accent dark:text-[var(--c)]")}>
                    {symbolFor(s.name)}
                  </span>
                  <span className="truncate text-[10.5px] leading-tight text-muted sm:text-[11px]">{s.name}</span>
                  {s.status === "pending" && (
                    <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-warn" aria-hidden />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <aside
        id="skill-detail"
        aria-live="polite"
        className="panel h-fit p-7 lg:sticky lg:top-24"
      >
        {selected ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#0b1030]"
                data-domain-bar
                style={{ background: domainColor[selected.domain] }}
              >
                {domainOf(selected.domain).label}
              </span>
              <PendingBadge status={selected.status} />
            </div>
            <p data-domain-color className="mt-5 font-mono text-7xl font-medium leading-none text-accent dark:text-[var(--c)]" style={{ ["--c" as string]: domainColor[selected.domain] }} aria-hidden>
              {symbolFor(selected.name)}
            </p>
            <h3 className="t-h3 mt-4">{selected.name}</h3>
            <dl className="mt-5 space-y-5 text-sm">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-subtle">What it is</dt>
                <dd className="mt-1.5 leading-relaxed text-muted">{selected.what}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-subtle">How I use it</dt>
                <dd className="mt-1.5 leading-relaxed">{selected.usage}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-subtle">Where it shows up</dt>
                <dd className="mt-2">
                  {relatedProjects.length ? (
                    <ul className="space-y-1.5">
                      {relatedProjects.map((p) => (
                        <li key={p.id}>
                          <Link
                            href={`/projects/${p.slug}/`}
                            className="group inline-flex items-center gap-1.5 text-accent underline-offset-4 hover:underline"
                          >
                            {p.title}
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-subtle">General engineering practice.</span>
                  )}
                </dd>
              </div>
            </dl>
          </>
        ) : (
          <p className="text-sm text-subtle">Select a skill to see how it is used.</p>
        )}
      </aside>
    </div>
  );
}
