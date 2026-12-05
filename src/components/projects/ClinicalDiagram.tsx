"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { clinicalArchitecture } from "@/content/projects";
import { cn } from "@/lib/utils";

const fields = [
  ["responsibility", "Responsibility"],
  ["dataFlow", "Data movement"],
  ["reliability", "Reliability"],
  ["security", "Security"],
  ["tradeoff", "Tradeoff"],
] as const;

export function ClinicalDiagram() {
  const [sel, setSel] = useState("ai");
  const node = clinicalArchitecture.find((n) => n.id === sel)!;
  const selIndex = clinicalArchitecture.findIndex((n) => n.id === sel);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
      <div className="panel-2 relative p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="t-eyebrow">Illustrative architecture · click a stage</p>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-ok/40 bg-ok/10 px-2.5 py-1 font-mono text-[10px] text-ok">
            <ShieldCheck className="h-3 w-3" aria-hidden /> No patient-level data to external LLMs
          </span>
        </div>
        <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2" aria-label="Pipeline stages">
          {clinicalArchitecture.map((n, i) => {
            const active = n.id === sel;
            const passed = i < selIndex;
            const isAi = n.id === "ai";
            return (
              <li key={n.id} className="relative">
                <button
                  type="button"
                  onClick={() => setSel(n.id)}
                  aria-pressed={active}
                  aria-controls="clinical-node-detail"
                  className={cn(
                    "relative flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all duration-300",
                    active
                      ? "border-accent bg-accent-soft"
                      : "border-line bg-surface hover:border-line-strong",
                    isAi && !active && "border-dashed border-ok/50",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-7 w-7 shrink-0 place-items-center rounded-lg font-mono text-[11px]",
                      active ? "bg-accent text-accent-fg" : passed ? "bg-accent/20 text-accent" : "bg-surface-2 text-subtle",
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{n.label}</span>
                    <span className="block truncate font-mono text-[10.5px] text-subtle">{n.sub}</span>
                  </span>
                  {active && <span className="pulse-ring absolute right-3 top-3 h-2 w-2 rounded-full bg-accent" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ol>
        <svg className="mt-4 h-2 w-full" viewBox="0 0 100 2" preserveAspectRatio="none" aria-hidden>
          <line x1="0" y1="1" x2="100" y2="1" stroke="var(--border-strong)" strokeWidth="2" />
          <line
            x1="0"
            y1="1"
            x2={((selIndex + 1) / clinicalArchitecture.length) * 100}
            y2="1"
            stroke="var(--accent)"
            strokeWidth="2"
            style={{ transition: "all .6s var(--ease-spring)" }}
          />
        </svg>
      </div>

      <div id="clinical-node-detail" aria-live="polite" className="panel p-5 sm:p-6">
        <p className="font-mono text-[11px] text-subtle">
          Stage {String(selIndex + 1).padStart(2, "0")} / {String(clinicalArchitecture.length).padStart(2, "0")}
        </p>
        <h4 className="t-h3 mt-2">{node.label}</h4>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {node.tech.map((t) => (
            <li key={t} className="rounded-md bg-accent-soft px-2 py-0.5 font-mono text-[10.5px] text-accent">
              {t}
            </li>
          ))}
        </ul>
        <dl className="mt-5 space-y-3.5 text-sm">
          {fields.map(([k, label]) => (
            <div key={k} className="grid grid-cols-[110px_1fr] gap-3">
              <dt className="font-mono text-[10px] uppercase leading-5 tracking-wider text-subtle">{label}</dt>
              <dd className="leading-relaxed text-muted">{node[k]}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
