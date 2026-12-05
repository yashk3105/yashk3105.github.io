import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { metrics } from "@/content/profile";
import { projects } from "@/content/projects";
import { visible } from "@/lib/visibility";
import { Section } from "@/components/ui/Section";
import { PendingBadge } from "@/components/ui/PendingBadge";
import { Counter } from "./Counter";

const kindLabel: Record<string, string> = {
  efficiency: "Efficiency",
  "budget-reallocation": "Budget reallocation",
  "cost-savings": "Cost savings",
  "cost-avoidance": "Cost avoidance",
  revenue: "Revenue influence",
  scale: "Scale",
};

/** Hidden entirely until at least one metric is verified (or in preview builds). */
export function Impact() {
  const list = visible(metrics);
  if (!list.length) return null;
  return (
    <Section
      id="impact"
      eyebrow="Measured results"
      title={["Measured,", "not promised"]}
      lead="Every figure says what it measures and which initiative it belongs to. Efficiency, budget reallocation and scale are different things, so they are labelled separately."
    >
      <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {list.map((m, i) => {
          const p = projects.find((x) => x.id === m.projectId);
          return (
            <li key={m.id} className="flex flex-col bg-surface p-6 sm:p-8" data-reveal style={{ ["--reveal-delay" as string]: `${i * 70}ms` }}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                  {kindLabel[m.kind]}
                </span>
                <PendingBadge status={m.status} />
              </div>
              <p className="condensed mt-6 text-7xl sm:text-8xl">
                <Counter value={m.value} prefix={m.prefix} suffix={m.suffix} />
              </p>
              <p className="mt-2 font-medium">{m.label}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{m.measures}</p>
              <p className="mt-2 text-xs leading-relaxed text-subtle">{m.context}</p>
              {p && (
                <Link
                  href={`/projects/${p.slug}/`}
                  className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm text-accent underline-offset-4 hover:underline"
                >
                  {p.title}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
