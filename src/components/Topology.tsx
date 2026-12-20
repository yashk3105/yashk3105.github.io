"use client";
import { RotateCcw, Unplug } from "lucide-react";
import { useState } from "react";
import { layers } from "@/data/portfolio";

/* Four layers, top to bottom. Each node is [x, y]; links join neighbours in the next layer. A request runs
   from the top to the bottom: take a node down and it finds another way. */
const W = 520, H = 440;
const rows: Array<Array<[number, number]>> = [
  [[150, 52], [330, 40]],
  [[92, 160], [248, 148], [420, 166]],
  [[170, 272], [352, 284]],
  [[96, 384], [262, 396], [428, 380]],
];
const near = (r: number, a: number, b: number) => Math.abs(rows[r][a][0] - rows[r + 1][b][0]) < 190;
const curve = (r: number, a: number, b: number) => { const [x1, y1] = rows[r][a], [x2, y2] = rows[r + 1][b], m = (y1 + y2) / 2; return `C${x1} ${m} ${x2} ${m} ${x2} ${y2}`; };
const links = rows.slice(0, -1).flatMap((row, r) => row.flatMap(([x, y], a) => rows[r + 1].flatMap((_, b) => near(r, a, b) ? [`M${x} ${y} ${curve(r, a, b)}`] : [])));
const routes = rows.slice(1).reduce<number[][]>((all, row, r) => all.flatMap((p) => row.flatMap((_, b) => near(r, p[r], b) ? [[...p, b]] : [])), rows[0].map((_, i) => [i]));
const pathOf = (p: number[]) => `M${rows[0][p[0]].join(" ")} ${p.slice(1).map((b, r) => curve(r, p[r], b)).join(" ")}`;
const START = routes.find((p) => p.join() === "0,1,1,1")!;
/** The working route that changes the least. */
const reroute = (down: string[], from: number[]) => routes.filter((p) => p.every((n, r) => !down.includes(`${r}${n}`))).sort((a, b) => b.filter((n, r) => n === from[r]).length - a.filter((n, r) => n === from[r]).length)[0] ?? null;

export function Topology() {
  const [layer, setLayer] = useState(1), [net, setNet] = useState<{ down: string[]; route: number[] | null; last: number[] }>({ down: [], route: START, last: START });
  const { down, route } = net;
  const toggle = (id: string) => setNet((n) => { const d = n.down.includes(id) ? n.down.filter((x) => x !== id) : [...n.down, id], next = reroute(d, n.last); return { down: d, route: next, last: next ?? n.last }; });
  // The button takes down a part the request is using right now, moving through the layers.
  const strike = () => { if (route) toggle(`${[1, 2, 0, 3][down.length % 4]}${route[[1, 2, 0, 3][down.length % 4]]}`); else setNet({ down: [], route: START, last: START }); };
  const n = down.length, status = !n ? layers[layer].caption : route ? `${n} down. The request found another way.` : `It took ${n} failures to stop it. Real systems need a plan for that too.`;
  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-stretch gap-3 sm:gap-6">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full touch-manipulation overflow-visible" fill="none" aria-hidden>
          {links.map((d) => <path key={d} d={d} stroke="var(--line-strong)" />)}
          {route && <g key={route.join()}><path d={pathOf(route)} stroke="var(--accent)" strokeWidth={2} pathLength={100} className="route" /><path d={pathOf(route)} stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" pathLength={100} className="packet" /></g>}
          {rows.map((row, r) => row.map(([cx, cy], i) => {
            const id = `${r}${i}`, off = down.includes(id), used = route?.[r] === i, on = r === layer && !n;
            return (
              <g key={id} data-node={id} onClick={() => toggle(id)} className="group/node cursor-pointer">
                <circle cx={cx} cy={cy} r={34} fill="transparent" />
                <circle cx={cx} cy={cy} r={used ? 20 : on ? 18 : 15} fill="var(--card)" stroke={off ? "var(--meta)" : used ? "var(--accent)" : on ? "var(--meta)" : "var(--line-strong)"} strokeDasharray={off ? "3 4" : undefined} className="transition-[r,stroke] duration-300 group-hover/node:stroke-ink" />
                {off ? <path d={`M${cx - 5} ${cy - 5}l10 10m0 -10l-10 10`} stroke="var(--ink)" strokeWidth={2} strokeLinecap="round" /> : <circle cx={cx} cy={cy} r={used ? 6 : 4} fill={used ? "var(--accent)" : "var(--meta)"} className="transition-[r,fill] duration-300" />}
              </g>
            );
          }))}
        </svg>
        <div role="group" aria-label="System layers" className="flex flex-col justify-around">
          {layers.map((l, r) => <button key={l.id} type="button" aria-pressed={r === layer} onClick={() => setLayer(r)} onFocus={() => setLayer(r)} onPointerEnter={() => setLayer(r)} className="min-h-11 text-left font-mono text-xs text-meta transition-colors aria-pressed:text-ink">{l.label}</button>)}
        </div>
      </div>
      <div className="mt-5 flex min-h-16 items-center justify-between gap-5 border-t border-line pt-4">
        <p className="text-sm" aria-live="polite">{status}</p>
        <button type="button" onClick={strike} className="btn shrink-0 px-4 text-[13px]">{route ? <Unplug className="size-4" aria-hidden /> : <RotateCcw className="size-4" aria-hidden />}{route ? "Break a node" : "Bring it back"}</button>
      </div>
    </div>
  );
}
