"use client";
import { Bot, Database, Server, UserRound, Waypoints } from "lucide-react";
import { useState } from "react";
import type { ArchNode, CaseStudy } from "@/data/portfolio";

const ICON = { source: Waypoints, service: Server, model: Bot, store: Database, human: UserRound } as const;
const size = (nodes: ArchNode[]) => Math.max(...nodes.map((n) => n.row)) + 1;
const center = (n: ArchNode, rows: number) => [((n.col + 0.5) / 3) * 100, ((n.row + 0.5) / rows) * 100];

function Edges({ project, active }: { project: CaseStudy; active?: string }) {
  const rows = size(project.nodes), find = (id: string) => center(project.nodes.find((n) => n.id === id)!, rows);
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full">
      {project.edges.map(([a, b], i) => {
        const [x1, y1] = find(a), [x2, y2] = find(b), lit = a === active || b === active, d = `M${x1} ${y1} L${x2} ${y2}`;
        return <g key={a + b} fill="none"><path d={d} vectorEffect="non-scaling-stroke" stroke={lit ? "var(--accent)" : "var(--line-strong)"} /><path d={d} pathLength={100} vectorEffect="non-scaling-stroke" className={active ? "pulse" : "hidden"} stroke="var(--accent)" strokeWidth={2} style={{ animationDelay: `${-i * 0.7}s` }} /></g>;
      })}
    </svg>
  );
}

/** The small schematic on a card. */
export function Preview({ project }: { project: CaseStudy }) {
  const rows = size(project.nodes);
  return (
    <div aria-hidden className="relative grid h-full min-h-32 grid-cols-3" style={{ gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}>
      <Edges project={project} />
      {project.nodes.map((n) => { const Icon = ICON[n.kind]; return (
        <span key={n.id} className="relative flex flex-col items-center justify-center" style={{ gridColumn: n.col + 1, gridRow: n.row + 1 }}><span className="grid size-10 place-items-center rounded-xl border border-line-strong bg-card text-body transition-colors duration-300 group-hover:text-accent"><Icon className="size-4" /></span></span>
      ); })}
    </div>
  );
}

/** The clickable diagram with its inspector. */
export function Diagram({ project }: { project: CaseStudy }) {
  const [id, setId] = useState(project.nodes[0].id), node = project.nodes.find((n) => n.id === id)!, rows = size(project.nodes);
  return (
    <div className="panel grid overflow-hidden md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="relative m-3 grid min-h-64 grid-cols-3 sm:m-4" style={{ gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }} role="group" aria-label="Architecture. Choose a part to see why it was built that way.">
        <Edges project={project} active={id} />
        {project.nodes.map((n) => { const Icon = ICON[n.kind]; return (
          <div key={n.id} className="relative flex items-center justify-center p-1.5 sm:p-2" style={{ gridColumn: n.col + 1, gridRow: n.row + 1 }}>
            <button type="button" aria-pressed={n.id === id} onClick={() => setId(n.id)} className="flex min-h-20 w-full max-w-36 flex-col items-center justify-center gap-2 rounded-xl border border-line-strong bg-canvas px-1.5 text-center text-xs leading-tight text-body transition-colors hover:text-ink aria-pressed:border-accent aria-pressed:bg-hover aria-pressed:text-ink">
              <Icon className="size-4" aria-hidden />{n.label}
            </button>
          </div>
        ); })}
      </div>
      <div className="border-t border-line p-5 md:border-l md:border-t-0 md:p-6" aria-live="polite">
        <h4 className="text-lg">{node.label}</h4>
        <p className="mt-2 text-sm leading-relaxed">{node.what}</p>
        <p className="mt-5 text-sm font-medium text-ink">Why this choice</p><p className="mt-1 text-sm leading-relaxed">{node.why}</p>
        <p className="mt-5 text-sm font-medium text-ink">Trade-off</p><p className="mt-1 text-sm leading-relaxed">{node.tradeoff}</p>
      </div>
    </div>
  );
}
