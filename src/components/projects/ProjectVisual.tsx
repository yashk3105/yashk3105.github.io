/**
 * Animated, illustrative mini-diagrams for each case study. Pure SVG + CSS motion paths:
 * no JS, paused automatically under reduced motion.
 */
type V = { nodes: Array<{ id: string; x: number; y: number; label: string; hot?: boolean }>; edges: Array<[string, string, boolean?]> };

const visuals: Record<string, V> = {
  "clinical-agentic-ai": {
    nodes: [
      { id: "src", x: 40, y: 120, label: "FHIR / HL7" },
      { id: "val", x: 125, y: 120, label: "Validate" },
      { id: "wh", x: 210, y: 60, label: "Warehouse" },
      { id: "orc", x: 210, y: 180, label: "Orchestrate" },
      { id: "ai", x: 300, y: 120, label: "AI assist" },
      { id: "hum", x: 385, y: 120, label: "Review", hot: true },
      { id: "aud", x: 300, y: 215, label: "Audit" },
      { id: "out", x: 460, y: 120, label: "Insight" },
    ],
    edges: [["src", "val"], ["val", "wh"], ["val", "orc"], ["wh", "ai"], ["orc", "ai"], ["ai", "hum"], ["hum", "out"], ["orc", "aud", true], ["hum", "aud", true]],
  },
  "workflow-automation": {
    nodes: [
      { id: "a", x: 40, y: 50, label: "Files" },
      { id: "b", x: 40, y: 120, label: "Systems" },
      { id: "c", x: 40, y: 190, label: "Sheets" },
      { id: "ing", x: 165, y: 120, label: "Ingest" },
      { id: "eng", x: 280, y: 120, label: "Rules engine" },
      { id: "exc", x: 380, y: 200, label: "Exceptions", hot: true },
      { id: "rep", x: 460, y: 80, label: "Reports" },
    ],
    edges: [["a", "ing"], ["b", "ing"], ["c", "ing"], ["ing", "eng"], ["eng", "rep"], ["eng", "exc", true]],
  },
  "enterprise-api": {
    nodes: [
      { id: "cl", x: 40, y: 120, label: "Consumer" },
      { id: "gw", x: 145, y: 120, label: "Gateway" },
      { id: "sv", x: 255, y: 120, label: "Service", hot: true },
      { id: "ca", x: 370, y: 50, label: "Cache" },
      { id: "db", x: 370, y: 190, label: "Database" },
      { id: "pt", x: 460, y: 120, label: "Partner API" },
    ],
    edges: [["cl", "gw"], ["gw", "sv"], ["sv", "ca"], ["sv", "db"], ["sv", "pt", true]],
  },
};

const W = 500;
const H = 240;

function path(a: { x: number; y: number }, b: { x: number; y: number }) {
  const mx = (a.x + b.x) / 2;
  return `M${a.x},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}`;
}

export function ProjectVisual({ id }: { id: string }) {
  const v = visuals[id];
  if (!v) return null;
  const n = (k: string) => v.nodes.find((x) => x.id === k)!;
  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-line"
      style={{ background: "radial-gradient(80% 80% at 30% 20%, var(--glow), transparent 70%), var(--surface)" }}
      aria-hidden
    >
      <div className="bg-grid absolute inset-0 opacity-70" />
      <div className="relative mx-auto aspect-[500/240] w-full">
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full">
          {v.edges.map(([a, b, dashed], i) => (
            <path
              key={i}
              d={path(n(a), n(b))}
              fill="none"
              stroke={dashed ? "var(--warm)" : "var(--accent)"}
              strokeOpacity={dashed ? 0.55 : 0.4}
              strokeWidth="1.4"
              strokeDasharray={dashed ? "3 5" : undefined}
            />
          ))}
        </svg>
        {/* packets (hidden when the visitor prefers reduced motion) */}
        <div className="absolute inset-0 motion-reduce:hidden">
          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible">
            {v.edges.map(([a, b, dashed], i) => (
              <circle key={i} r="3.6" fill={dashed ? "var(--warm)" : "var(--accent-2)"}>
                <animateMotion dur={`${2.4 + (i % 3) * 0.6}s`} begin={`${(i * 0.37) % 2}s`} repeatCount="indefinite" path={path(n(a), n(b))} />
              </circle>
            ))}
          </svg>
        </div>
        {v.nodes.map((nd) => (
          <div
            key={nd.id}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5"
            style={{ left: `${(nd.x / W) * 100}%`, top: `${(nd.y / H) * 100}%` }}
          >
            <span
              className={`grid h-7 w-7 place-items-center rounded-full border bg-bg sm:h-9 sm:w-9 ${nd.hot ? "border-warm" : "border-accent/60"}`}
              style={{ animation: "node-glow 3s ease-in-out infinite" }}
            >
              <span className={`h-2 w-2 rounded-full sm:h-2.5 sm:w-2.5 ${nd.hot ? "bg-warm" : "bg-accent"}`} />
            </span>
            <span className="whitespace-nowrap font-mono text-[8.5px] text-muted sm:text-[10.5px]">{nd.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
