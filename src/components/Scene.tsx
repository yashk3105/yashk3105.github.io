"use client";
import { useInView } from "motion/react";
import { useRef } from "react";

/* One drawing per case study, showing the idea that makes it different. Each rests on its telling frame
   and plays when the card is hovered or focused (or on its own where there is no hover). See `.scene` in globals.css. */
const T = ({ x, y, children, end, mid, ink }: { x: number; y: number; children: string; end?: boolean; mid?: boolean; ink?: boolean }) => <text x={x} y={y} textAnchor={end ? "end" : mid ? "middle" : "start"} fill={ink ? "var(--ink)" : "var(--meta)"}>{children}</text>;
const Cross = ({ x, y }: { x: number; y: number }) => <path d={`M${x - 4} ${y - 4}l8 8m0 -8l-8 8`} stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />;
const late = (s: number) => ({ animationDelay: `${s}s` });

/** A run as a timeline. The answer is wrong, so follow it back to the step that caused it. */
function Trace() {
  const steps = [["Plan", 92, 46], ["Look up", 138, 74], ["Tool call", 212, 44], ["Answer", 256, 70]] as const;
  return (
    <>
      {steps.map(([name, x, w], i) => { const y = 30 + i * 40, bad = i === 2; return (
        <g key={name}>
          <T x={4} y={y + 4} ink={bad}>{name}</T><path d={bad ? `M84 ${y}H112M270 ${y}H352` : `M84 ${y}H352`} stroke="var(--line)" />
          <rect x={x} y={y - 8} width={w} height={16} rx={4} className="s-grow" style={late(i * 0.22)} fill={bad ? "var(--fault)" : "var(--line-strong)"} />
        </g>
      ); })}
      <g className="s-pop text-fault" style={late(1)}><Cross x={339} y={150} /></g>
      <path d="M326 136V120Q326 110 316 110H264" stroke="var(--ink)" strokeOpacity={0.75} strokeWidth={1.6} pathLength={100} className="s-draw" style={late(1.2)} /><path d="M270 105L263 110L270 115" stroke="var(--ink)" strokeOpacity={0.75} strokeWidth={1.6} className="s-pop" style={late(1.9)} />
      <g className="s-pop" style={late(2)}><rect x={205} y={95} width={58} height={30} rx={8} stroke="var(--fault)" /><T x={200} y={114} end ink>Failed here</T></g>
    </>
  );
}

/** Four models feed one job. One runs out; another takes over, and the line to the right never stops. */
function Failover() {
  const names = ["AI writer", "AI reviewer", "Backup model", "Local model"], d = (i: number) => `M92 ${32 + i * 44}C150 ${32 + i * 44} 150 98 214 98`;
  return (
    <>
      {names.map((n, i) => <g key={n}><T x={4} y={36 + i * 44} ink={i === 1}>{n}</T><path d={d(i)} stroke="var(--trace)" strokeDasharray={i ? undefined : "3 5"} /></g>)}
      <path d={d(0)} stroke="var(--accent)" strokeWidth={2} pathLength={100} className="s-out" />
      <g className="s-pop text-fault" style={late(0.9)}><circle cx={92} cy={32} r={9} fill="var(--card)" stroke="currentColor" /><Cross x={92} y={32} /></g>
      <path d={d(1)} stroke="var(--accent)" strokeWidth={2} pathLength={100} className="s-draw" style={late(1.1)} />
      <path d="M214 98H318" stroke="var(--accent)" strokeWidth={2} /><path d="M214 98H318" stroke="var(--ink)" strokeWidth={3} strokeLinecap="round" pathLength={100} className="s-run" />
      <circle cx={214} cy={98} r={7} fill="var(--card)" stroke="var(--accent)" strokeWidth={1.6} />
      <circle cx={332} cy={98} r={13} fill="var(--card)" stroke="var(--accent)" strokeWidth={1.6} /><path d="M326 98l4 4l8 -8" stroke="var(--ink)" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      <T x={266} y={84} mid>Same job</T>
    </>
  );
}

/** Patient records stay put. Checks go to them, and only a summary crosses the line. */
function Boundary() {
  const flagged = [5, 11];
  return (
    <>
      <rect x={6} y={26} width={206} height={146} rx={12} stroke="var(--ink)" strokeOpacity={0.5} strokeWidth={1.4} /><T x={8} y={15}>Patient records</T>
      {Array.from({ length: 15 }, (_, i) => { const x = 24 + (i % 5) * 36, y = 44 + Math.floor(i / 5) * 40, hit = flagged.includes(i); return <g key={i} stroke={hit ? "var(--fault)" : "var(--trace)"}><rect x={x} y={y} width={24} height={30} rx={4} /><path d={`M${x + 6} ${y + 10}h12M${x + 6} ${y + 16}h12M${x + 6} ${y + 22}h7`} /></g>; })}
      <rect x={18} y={36} width={36} height={126} rx={8} stroke="var(--accent)" strokeWidth={1.6} fill="var(--spot)" className="s-scan" />
      <path d="M212 99H296" stroke="var(--accent)" strokeWidth={1.6} pathLength={100} className="s-draw" style={late(1.3)} /><circle cx={212} cy={99} r={4} fill="var(--accent)" />
      <T x={252} y={88} mid ink>Summary</T><T x={252} y={118} mid>only</T>
      <circle cx={332} cy={99} r={36} stroke="var(--line-strong)" fill="var(--card)" /><T x={332} y={96} mid ink>AI</T><T x={332} y={109} mid ink>reviewer</T>
    </>
  );
}

/** The old block gets lighter one piece at a time, and never stops running. */
function Migration() {
  const moved = [2, 5, 8, 1, 4], spot = (i: number) => [14 + (i % 3) * 32, 34 + Math.floor(i / 3) * 32];
  const to = [[206, 34], [262, 34], [318, 34], [234, 98], [290, 98]];
  return (
    <>
      <T x={14} y={184}>Legacy rules</T><T x={206} y={184}>Services on AWS</T>
      <rect x={6} y={26} width={110} height={142} rx={10} stroke="var(--line-strong)" />
      {Array.from({ length: 12 }, (_, i) => { const [x, y] = spot(i); return <rect key={i} x={x} y={y} width={30} height={30} rx={3} {...(moved.includes(i) ? { stroke: "var(--line-strong)", strokeDasharray: "3 4" } : { fill: "var(--line-strong)" })} />; })}
      {[[0, 3], [1, 3], [1, 4], [2, 4]].map(([a, b]) => <path key={`${a}${b}`} d={`M${to[a][0] + 15} 64L${to[b][0] + 15} 98`} stroke="var(--line-strong)" />)}
      {moved.map((m, k) => { const [x, y] = spot(m), [tx, ty] = to[k]; return <rect key={m} x={tx} y={ty} width={30} height={30} rx={8} fill="var(--card)" stroke="var(--accent)" strokeWidth={1.6} className="s-move" style={{ ...late(k * 0.28), "--fx": `${x - tx}px`, "--fy": `${y - ty}px` } as React.CSSProperties} />; })}
      <path d="M134 98H186M179 92L186 98L179 104" stroke="var(--meta)" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

const SCENES: Record<string, () => React.ReactNode> = { evaluation: Trace, "black-swan": Failover, clinical: Boundary, modernization: Migration };
export function Scene({ id, className = "" }: { id: string; className?: string }) {
  const Art = SCENES[id], ref = useRef<SVGSVGElement>(null), seen = useInView(ref, { amount: 0.6 });
  return <svg ref={ref} data-seen={seen || undefined} viewBox="0 0 360 196" fill="none" aria-hidden className={`scene size-full font-mono text-[11.5px] ${className}`}><Art /></svg>;
}
