"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, MapPin } from "lucide-react";
import { metrics, roles } from "@/content/profile";
import { projects } from "@/content/projects";
import { SHOW_PENDING, visible } from "@/lib/visibility";
import { formatMonth } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function ExperienceTimeline({ showPending = SHOW_PENDING }: { showPending?: boolean }) {
  const list = visible(roles, showPending);
  const [open, setOpen] = useState<string | null>(list[0]?.id ?? null);

  return (
    <ol className="relative">
      <span className="absolute bottom-2 left-[11px] top-2 w-px bg-gradient-to-b from-accent via-line-strong to-transparent md:left-[171px]" aria-hidden />
      {list.map((r) => {
        const isOpen = open === r.id;
        const dates = r.start ? `${formatMonth(r.start)} – ${r.current ? "Present" : formatMonth(r.end)}` : showPending ? "Dates pending" : "Previously";
        const roleProjects = visible(projects, showPending).filter((p) => r.projects.includes(p.id));
        const roleMetrics = visible(metrics, showPending).filter((m) => roleProjects.some((p) => p.id === m.projectId));
        return (
          <li key={r.id} className="relative grid gap-4 pb-10 pl-10 md:grid-cols-[150px_1fr] md:gap-12 md:pl-0" data-reveal>
            <div className="md:pt-5 md:text-right">
              <p className="font-mono text-xs text-subtle">{dates}</p>
              {r.current && <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-ok">Current</p>}
            </div>
            <span
              className={cn(
                "absolute left-[6px] top-1.5 h-3 w-3 rounded-full border-2 md:left-[166px] md:top-6",
                r.current ? "border-accent bg-accent" : "border-line-strong bg-bg",
              )}
              aria-hidden
            />
            <div className="panel overflow-hidden">
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`role-${r.id}`}
                  onClick={() => setOpen(isOpen ? null : r.id)}
                  className="flex w-full items-start justify-between gap-4 p-5 text-left sm:p-6"
                >
                  <span>
                    <span className="block font-display text-3xl font-bold tracking-tight sm:text-4xl">
                      {r.company}
                      {r.client && <span className="ml-2 align-middle font-mono text-xs font-normal tracking-normal text-subtle">client: {r.client}</span>}
                    </span>
                    <span className="mt-1.5 block text-base font-medium text-accent">
                      {r.functionalTitle ?? (showPending ? "Title pending confirmation" : "Software development")}
                      {r.officialTitle && r.officialTitle !== r.functionalTitle && (
                        <span className="text-subtle"> · Official title: {r.officialTitle}</span>
                      )}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn("mt-1 h-5 w-5 shrink-0 text-subtle transition-transform duration-300", isOpen && "rotate-180")}
                    aria-hidden
                  />
                </button>
              </h3>
              <div className="px-5 pb-5 sm:px-6">
                <p className="text-[15px] leading-relaxed text-muted">{r.summary}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {r.focus.map((f) => (
                    <li key={f} className="rounded-md border border-line bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-muted">
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div
                id={`role-${r.id}`}
                hidden={!isOpen}
                className="border-t border-line bg-surface-2/50 px-5 py-5 sm:px-6"
              >
                {r.location && (
                  <p className="mb-4 inline-flex items-center gap-1.5 font-mono text-xs text-subtle">
                    <MapPin className="h-3 w-3" aria-hidden /> {r.location}
                  </p>
                )}
                <div className="grid gap-6 sm:grid-cols-2">
                  {r.details.map((d) => (
                    <div key={d.label}>
                      <p className="t-eyebrow mb-2">{d.label}</p>
                      <ul className="space-y-2 text-sm leading-relaxed">
                        {d.items.map((it) => (
                          <li key={it} className="flex gap-2">
                            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden />
                            <span>{it}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  {(roleProjects.length > 0 || roleMetrics.length > 0) && (
                    <div>
                      <p className="t-eyebrow mb-2">Related work</p>
                      <ul className="space-y-1.5 text-sm">
                        {roleProjects.map((p) => (
                          <li key={p.id}>
                            <Link href={`/projects/${p.slug}/`} className="text-accent underline-offset-4 hover:underline">
                              {p.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                      {roleMetrics.length > 0 && (
                        <ul className="mt-3 flex flex-wrap gap-2">
                          {roleMetrics.map((m) => (
                            <li key={m.id} className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs">
                              <span className="font-mono font-medium text-fg">
                                {m.prefix}
                                {m.value.toLocaleString("en-US")}
                                {m.suffix}
                              </span>{" "}
                              <span className="text-muted">{m.label.toLowerCase()}</span>
                              {m.status === "pending" && <span className="ml-1 text-warn">(pending)</span>}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
