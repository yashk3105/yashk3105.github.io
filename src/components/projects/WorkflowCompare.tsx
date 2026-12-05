"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, FileSpreadsheet, Gauge, Hand, Repeat, Search, UserCheck, Workflow, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const before = [
  { icon: FileSpreadsheet, title: "Fragmented inputs", body: "Data pulled by hand from several tools and spreadsheets." },
  { icon: Repeat, title: "Repetitive checks", body: "The same validation repeated manually, analyst by analyst." },
  { icon: Search, title: "Manual investigation", body: "Every anomaly traced by hand, with inconsistent depth." },
  { icon: Hand, title: "Slow reporting", body: "Results compiled manually at the end of the cycle." },
];

const after = [
  { icon: Workflow, title: "Automated ingestion", body: "Inputs land in one place on a schedule or event." },
  { icon: CheckCircle2, title: "Standardised validation", body: "A reusable engine applies the same rules every time." },
  { icon: Zap, title: "Issue identification", body: "Exceptions are surfaced and prioritised automatically." },
  { icon: UserCheck, title: "Human review where it matters", body: "Analysts focus on judgement calls, not rote checks." },
  { icon: Gauge, title: "Rapid reporting & monitoring", body: "Reports and run health are always current." },
];

export function WorkflowCompare() {
  const [mode, setMode] = useState<"before" | "after">("after");
  const steps = mode === "before" ? before : after;
  return (
    <div className="panel-2 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="t-eyebrow">Process comparison · conceptual</p>
        <div role="radiogroup" aria-label="Workflow state" className="inline-flex rounded-full border border-line bg-surface p-0.5">
          {(["before", "after"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              onClick={() => setMode(m)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-medium capitalize transition-colors",
                mode === m ? (m === "before" ? "bg-warn/15 text-warn" : "bg-ok/15 text-ok") : "text-subtle hover:text-fg",
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      <ol className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-5" aria-live="polite">
        {steps.map((s, i) => {
          const Icon = s.icon;
          return (
            <li
              key={`${mode}-${s.title}`}
              className="relative rounded-xl border border-line bg-surface p-4"
              style={{ animation: "fadeUp .5s var(--ease-spring) both", animationDelay: `${i * 60}ms` }}
            >
              <Icon className={cn("h-4 w-4", mode === "before" ? "text-warn" : "text-ok")} aria-hidden />
              <p className="mt-3 text-sm font-medium">{s.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{s.body}</p>
            </li>
          );
        })}
        {mode === "before" && (
          <li className="flex items-center gap-2 rounded-xl border border-dashed border-warn/40 p-4 text-xs text-warn">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
            Inconsistent results, hard to audit.
          </li>
        )}
      </ol>
    </div>
  );
}
