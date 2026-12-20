"use client";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { domains, projects, skills } from "@/data/portfolio";
import { getLens, prioritize } from "@/lib/lens";
import { useApp } from "./Provider";

export function Skills() {
  const { lens, openProject } = useApp(), view = getLens(lens), [id, setId] = useState("postgresql");
  const skill = skills.find((s) => s.id === id)!;
  return (
    <section id="systems" className="wrap pt-28" aria-labelledby="systems-title">
      <h2 id="systems-title" className="text-3xl sm:text-4xl">Systems and tools</h2>
      <p className="mt-3 max-w-[60ch]">Point at or tap a skill to see how I’ve used it, and where.</p>
      <div className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <div className="panel grid sm:grid-cols-2">
          {domains.map((d, i) => (
            <div key={d.id} className={`p-5 sm:p-6 ${i ? "border-t border-line" : ""} ${i === 1 ? "sm:border-t-0" : ""} ${i % 2 ? "sm:border-l sm:border-line" : ""}`}>
              <h3 className="text-base">{d.label}</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {prioritize(skills.filter((s) => s.domain === d.id), view.skills).map((s) => { const key = view.skills.includes(s.id); return (
                  <li key={s.id}>
                    <button type="button" aria-pressed={s.id === id} onClick={() => setId(s.id)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setId(s.id); }} onFocus={() => setId(s.id)}
                      className={`min-h-11 rounded-full border px-3.5 text-[13px] transition-colors aria-pressed:border-accent aria-pressed:bg-hover aria-pressed:text-ink sm:min-h-9 ${key ? "border-line-strong text-ink" : "border-line text-body"}`}>{s.name}</button>
                  </li>
                ); })}
              </ul>
              {skill.domain === d.id && <p className="mt-4 border-l-2 border-accent pl-3 text-sm leading-relaxed lg:hidden"><span className="font-medium text-ink">{skill.name}.</span> {skill.context}</p>}
            </div>
          ))}
        </div>
        <div className="panel flex flex-col p-6 lg:sticky lg:top-40 lg:self-start">
          <div className="min-h-32 max-lg:hidden" aria-live="polite"><h3 className="text-xl">{skill.name}</h3><p className="mt-2 leading-relaxed">{skill.context}</p></div>
          <p className="text-sm font-medium text-ink lg:mt-6">Case studies<span className="lg:hidden"> with {skill.name}</span></p>
          <ul className="mt-2 border-t border-line">
            {projects.map((p) => { const used = skill.projects.includes(p.id); return (
              <li key={p.id} className="border-b border-line last:border-0">
                <button type="button" onClick={() => openProject(p.id)} className={`flex min-h-12 w-full items-center justify-between gap-3 py-2.5 text-left text-sm transition-colors hover:text-ink ${used ? "text-ink" : "text-meta"}`}>
                  <span className="flex items-center gap-3"><span aria-hidden className={`size-1.5 shrink-0 rounded-full transition-colors ${used ? "bg-accent" : "bg-line-strong"}`} />{p.title}{used && <span className="sr-only">, uses {skill.name}</span>}</span><ArrowUpRight className="size-4 shrink-0" aria-hidden />
                </button>
              </li>
            ); })}
          </ul>
        </div>
      </div>
    </section>
  );
}
