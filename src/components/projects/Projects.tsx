import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/content/projects";
import { metrics } from "@/content/profile";
import { visible } from "@/lib/visibility";
import { Section } from "@/components/ui/Section";
import { PendingBadge } from "@/components/ui/PendingBadge";
import { ClinicalDiagram } from "./ClinicalDiagram";
import { WorkflowCompare } from "./WorkflowCompare";
import { ProjectVisual } from "./ProjectVisual";
import { cn } from "@/lib/utils";

export function Projects() {
  const list = visible(projects);
  return (
    <Section
      id="projects"
      eyebrow="Featured engineering"
      title={["Things I've built,", "and how I reasoned."]}
      lead="Each case study covers the problem, the architecture, the decisions and the tradeoffs. Diagrams are illustrative and use synthetic examples. No employer code, data or internal details are shown."
    >
      <div className="space-y-28 md:space-y-40">
        {list.map((p, i) => {
          const results = visible(metrics).filter((m) => p.results.includes(m.id));
          return (
            <article key={p.id} aria-labelledby={`proj-${p.id}`}>
              <div className={cn("grid items-center gap-10 lg:grid-cols-2 lg:gap-16", i % 2 === 1 && "lg:[&>*:first-child]:order-2")}>
                <div data-reveal>
                  <ProjectVisual id={p.id} />
                </div>
                <div data-reveal style={{ ["--reveal-delay" as string]: "120ms" }}>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="condensed text-6xl leading-none text-accent/80">{p.index}</span>
                    <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-subtle">
                      {p.label === "Illustrative" ? "Case study" : p.label}
                    </span>
                    <PendingBadge status={p.status} />
                  </div>
                  <h3 id={`proj-${p.id}`} className="mt-4 font-display text-3xl font-bold leading-[1.08] tracking-tight sm:text-[2.6rem]">
                    {p.title}
                  </h3>
                  <p className="mt-4 text-lg leading-relaxed text-muted">{p.tagline}</p>
                  <p className="mt-4 leading-relaxed text-muted">{p.problem}</p>
                  <ul className="mt-6 flex flex-wrap gap-1.5">
                    {visible(p.stack).map((s) => (
                      <li key={s.name} className="rounded-full border border-line bg-surface px-3 py-1 font-mono text-[11px] text-muted">
                        {s.name}
                        {s.status === "pending" && <span className="ml-1 text-warn" title="Pending verification">•</span>}
                      </li>
                    ))}
                  </ul>
                  {results.length > 0 && (
                    <div className="mt-7 flex flex-wrap gap-8">
                      {results.map((m) => (
                        <div key={m.id}>
                          <p className="condensed text-5xl text-warm">
                            {m.prefix}
                            {m.value.toLocaleString("en-US")}
                            {m.suffix}
                          </p>
                          <p className="mt-1 max-w-[14rem] text-xs text-subtle">
                            {m.label}
                            {m.status === "pending" && <span className="ml-1 text-warn">(pending)</span>}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                  <Link
                    href={`/projects/${p.slug}/`}
                    className="group mt-8 inline-flex items-center gap-2 border-b-2 border-warm pb-1 text-[15px] font-semibold"
                  >
                    How it works
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                    <span className="sr-only">: {p.title}</span>
                  </Link>
                </div>
              </div>
              {p.id === "clinical-agentic-ai" && (
                <div className="mt-12" data-reveal>
                  <ClinicalDiagram />
                </div>
              )}
              {p.id === "workflow-automation" && (
                <div className="mt-12" data-reveal>
                  <WorkflowCompare />
                </div>
              )}
            </article>
          );
        })}
      </div>
    </Section>
  );
}
