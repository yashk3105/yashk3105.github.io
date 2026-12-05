import { site } from "@/data/site";

/**
 * One-time intro: an architecture graph boots up while a progress bar fills.
 * Driven entirely by CSS (see .intro in globals.css) so it always dismisses itself,
 * shows only on the first visit per session, and is skipped for reduced motion.
 */
const nodes = [
  [40, 60], [40, 140], [130, 30], [130, 100], [130, 170], [220, 65], [220, 135], [300, 100],
] as const;
const edges = [
  [0, 2], [0, 3], [1, 3], [1, 4], [2, 5], [3, 5], [3, 6], [4, 6], [5, 7], [6, 7],
] as const;

export function Intro() {
  return (
    <div className="intro" aria-hidden="true">
      <div className="flex w-[min(340px,80vw)] flex-col items-center">
        <svg viewBox="0 0 340 200" className="w-full">
          {edges.map(([a, b], i) => (
            <line
              key={i}
              className="e"
              x1={nodes[a][0]}
              y1={nodes[a][1]}
              x2={nodes[b][0]}
              y2={nodes[b][1]}
              stroke="var(--accent)"
              strokeOpacity="0.5"
              strokeWidth="1.2"
              style={{ animationDelay: `${300 + i * 110}ms` }}
            />
          ))}
          {nodes.map(([x, y], i) => (
            <circle
              key={i}
              className="n"
              cx={x}
              cy={y}
              r={i === 7 ? 7 : 5}
              fill={i === 7 ? "var(--warm)" : "var(--accent)"}
              style={{ animationDelay: `${i * 160}ms` }}
            />
          ))}
        </svg>
        <div className="mt-8 h-px w-full overflow-hidden bg-[var(--border)]">
          <div className="intro-bar h-full w-full bg-gradient-to-r from-accent via-accent-3 to-warm" />
        </div>
        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-subtle">Booting systems</p>
      </div>
      <div className="absolute inset-x-8 bottom-8 flex justify-between font-mono text-[11px] text-subtle">
        <span>Yash Khairnar</span>
        <span>{site.title}</span>
      </div>
    </div>
  );
}
