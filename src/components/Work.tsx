"use client";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { projects } from "@/data/portfolio";
import { getLens, prioritize } from "@/lib/lens";
import { asset } from "@/lib/site";
import { CaseStudy } from "./CaseStudy";
import { Preview } from "./Diagram";
import { Dialog } from "./Dialog";
import { useApp } from "./Provider";

/* An uneven grid: one wide lead story, then a narrow and a wide card, then one across. */
const SPAN = ["lg:col-span-12", "lg:col-span-5", "lg:col-span-7", "lg:col-span-12"];

export function Work() {
  const { lens, openProject } = useApp(), list = prioritize(projects, getLens(lens).projects);
  return (
    <section id="architecture" className="wrap pt-28" aria-labelledby="work-title">
      <h2 id="work-title" className="text-3xl sm:text-4xl">Architecture, and the decisions behind it</h2>
      <p className="mt-3 max-w-[60ch]">Four systems. Open one to see the problem, the diagram and what I traded away.</p>
      <div className="mt-10 grid gap-4 lg:grid-cols-12 lg:gap-5">
        {list.map((p, i) => { const wide = i === 0 || i === 3; return (
          <motion.article layout="position" key={p.id} className={`spot group panel flex flex-col gap-8 p-6 transition-colors duration-300 hover:border-line-strong hover:bg-hover sm:p-8 ${SPAN[i]} ${wide ? "lg:flex-row lg:items-center lg:gap-14" : ""} ${i === 3 ? "lg:flex-row-reverse" : ""}`}>
            <div className={`flex flex-col ${wide ? "lg:w-[52%]" : "flex-1"}`}>
              <p className="label">{[p.domain, p.timeframe].filter(Boolean).join(" · ")}</p>
              <h3 className={`mt-3 leading-tight ${i === 0 ? "text-2xl sm:text-[2rem]" : "text-2xl"}`}>
                {/* A real link: it opens the drawer, and still works in a new tab or without JavaScript. */}
                <a href={asset(`/projects/${p.slug}/`)} aria-haspopup="dialog" className="after:absolute after:inset-0 after:z-10 after:rounded-2xl" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); openProject(p.id); }}>{p.title}</a>
              </h3>
              <p className="mt-3 max-w-[52ch] leading-relaxed">{p.outcome}</p>
              <div className="mt-6 flex items-end justify-between gap-4"><ul className="flex flex-wrap gap-2" aria-label="Technologies">{p.tags.map((t) => <li key={t} className="chip">{t}</li>)}</ul><ArrowUpRight className="size-5 shrink-0 text-meta transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden /></div>
            </div>
            <div className={`${wide ? "h-40 lg:h-52 lg:flex-1" : "order-first h-36"}`}><Preview project={p} /></div>
          </motion.article>
        ); })}
      </div>
    </section>
  );
}

export function Drawer() {
  const { project, openProject } = useApp(), p = projects.find((x) => x.id === project);
  const [last, setLast] = useState(p); // keeps the content in place while the drawer slides out
  if (p && p !== last) setLast(p);
  return <Dialog kind="sheet" open={!!p} onClose={() => { if (p) openProject(null); }} label={last?.title ?? "Case study"}>{last && <CaseStudy key={last.id} project={last} />}</Dialog>;
}
