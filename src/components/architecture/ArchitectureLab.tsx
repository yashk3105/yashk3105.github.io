"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Database, Eye, Inbox, Monitor, Pause, Play, RotateCcw, Server, SkipForward, User } from "lucide-react";
import { labSystems, type LabNodeKind, type StepState } from "@/content/architecture-lab";
import { cn } from "@/lib/utils";

const kindIcon: Record<LabNodeKind, typeof Server> = {
  client: Monitor,
  service: Server,
  data: Database,
  ai: Bot,
  queue: Inbox,
  observe: Eye,
  human: User,
};

const stateStyle: Record<StepState, { ring: string; text: string; label: string }> = {
  active: { ring: "border-accent bg-accent-soft", text: "text-accent", label: "ACTIVE" },
  ok: { ring: "border-ok bg-ok/10", text: "text-ok", label: "OK" },
  fail: { ring: "border-fail bg-fail/10", text: "text-fail", label: "FAIL" },
  retry: { ring: "border-warn bg-warn/10", text: "text-warn", label: "RETRY" },
  fallback: { ring: "border-accent-3 bg-accent-3/10", text: "text-accent-3", label: "FALLBACK" },
  log: { ring: "border-accent-2 bg-accent-2/10", text: "text-accent-2", label: "LOG" },
  human: { ring: "border-fg bg-surface-2", text: "text-fg", label: "HUMAN" },
};

const detailFields = [
  ["purpose", "Purpose"],
  ["scaling", "Scaling"],
  ["errors", "Error handling"],
  ["security", "Security"],
  ["observability", "Observability"],
] as const;

export function ArchitectureLab() {
  const [sysId, setSysId] = useState(labSystems[0].id);
  const system = labSystems.find((s) => s.id === sysId)!;
  const [nodeId, setNodeId] = useState(system.nodes[0].id);
  const [failId, setFailId] = useState<string | null>(null);
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const logRef = useRef<HTMLOListElement>(null);

  const scenario = system.failures.find((f) => f.id === failId) ?? null;
  const node = system.nodes.find((n) => n.id === nodeId) ?? system.nodes[0];

  const selectSystem = (id: string) => {
    const s = labSystems.find((x) => x.id === id)!;
    setSysId(id);
    setNodeId(s.nodes[0].id);
    setFailId(null);
    setStep(-1);
    setPlaying(false);
  };

  const selectFailure = (id: string | null) => {
    setFailId(id);
    setStep(-1);
    setPlaying(id !== null);
  };

  const done = scenario ? step >= scenario.steps.length - 1 : false;
  const running = playing && !done;

  const goTo = (n: number) => {
    if (!scenario) return;
    const next = Math.min(scenario.steps.length - 1, n);
    setStep(next);
    if (next >= 0) setNodeId(scenario.steps[next].node);
  };

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => goTo(step + 1), step < 0 ? 250 : 950);
    return () => clearTimeout(t);
  });

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [step]);

  /** Latest state per node up to the current step. */
  const nodeStates = new Map<string, StepState>();
  if (scenario) for (let i = 0; i <= step; i++) nodeStates.set(scenario.steps[i].node, scenario.steps[i].state);

  const current = scenario && step >= 0 ? scenario.steps[step] : null;
  const pos = (id: string) => system.nodes.find((n) => n.id === id)!;
  /** Inset the 0..100 layout so edge nodes are never clipped. */
  const X = (x: number) => 9 + x * 0.82;
  const Y = (y: number) => 8 + y * 0.84;

  return (
    <div className="space-y-5">
      {/* System selector */}
      <div role="tablist" aria-label="Architecture" className="flex flex-wrap gap-2">
        {labSystems.map((s) => (
          <button
            key={s.id}
            role="tab"
            type="button"
            id={`tab-${s.id}`}
            aria-selected={s.id === sysId}
            aria-controls="lab-panel"
            onClick={() => selectSystem(s.id)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
              s.id === sysId ? "border-fg bg-fg text-bg" : "border-line bg-surface text-muted hover:text-fg",
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div id="lab-panel" role="tabpanel" aria-labelledby={`tab-${sysId}`} className="panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <p className="text-sm text-muted">{system.tagline}</p>
          <span className="font-mono text-[10px] uppercase tracking-wider text-subtle">Synthetic · educational</span>
        </div>

        <div className="grid lg:grid-cols-[1.55fr_1fr]">
          {/* Diagram */}
          <div className="relative border-b border-line lg:border-b-0 lg:border-r">
            <div className="bg-grid relative hidden h-[440px] sm:block">
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                {system.edges.map((e) => {
                  const a = pos(e.from);
                  const b = pos(e.to);
                  const hot =
                    current && (current.node === e.to || current.node === e.from) && nodeStates.has(e.from) && nodeStates.has(e.to);
                  return (
                    <g key={`${e.from}-${e.to}`}>
                      <line x1={X(a.x)} y1={Y(a.y)} x2={X(b.x)} y2={Y(b.y)} stroke="var(--border-strong)" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
                      <line
                        x1={X(a.x)}
                        y1={Y(a.y)}
                        x2={X(b.x)}
                        y2={Y(b.y)}
                        stroke="var(--accent)"
                        strokeOpacity={hot ? 0.9 : 0.35}
                        strokeWidth={hot ? 2 : 1.2}
                        vectorEffect="non-scaling-stroke"
                        className="flow-dash"
                      />
                    </g>
                  );
                })}
              </svg>
              {system.nodes.map((n) => {
                const Icon = kindIcon[n.kind];
                const st = nodeStates.get(n.id);
                const isSel = n.id === nodeId;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setNodeId(n.id)}
                    aria-pressed={isSel}
                    aria-label={`${n.label}${st ? `, state ${stateStyle[st].label.toLowerCase()}` : ""}`}
                    style={{ left: `${X(n.x)}%`, top: `${Y(n.y)}%` }}
                    className={cn(
                      "absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 rounded-xl border bg-surface px-2.5 py-2 text-center shadow-sm transition-all duration-300 [transition-timing-function:var(--ease-spring)]",
                      st ? stateStyle[st].ring : "border-line",
                      isSel && "scale-110 ring-2 ring-accent/40",
                      current?.node === n.id && "z-10",
                    )}
                  >
                    <Icon className={cn("h-4 w-4", st ? stateStyle[st].text : "text-muted")} aria-hidden />
                    <span className="whitespace-nowrap text-[11px] font-medium leading-none">{n.label}</span>
                    {st && (
                      <span className={cn("font-mono text-[8.5px] font-medium tracking-wider", stateStyle[st].text)}>
                        {stateStyle[st].label}
                      </span>
                    )}
                    {current?.node === n.id && (
                      <span className={cn("pulse-ring absolute inset-0 -z-10 rounded-xl border-2", stateStyle[current.state].ring)} aria-hidden />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Mobile: simplified list of components, same interactions */}
            <ul className="grid grid-cols-2 gap-2 p-4 sm:hidden" aria-label="Components">
              {system.nodes.map((n) => {
                const Icon = kindIcon[n.kind];
                const st = nodeStates.get(n.id);
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => setNodeId(n.id)}
                      aria-pressed={n.id === nodeId}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-lg border p-2.5 text-left text-xs",
                        st ? stateStyle[st].ring : "border-line bg-surface",
                        n.id === nodeId && "ring-2 ring-accent/40",
                      )}
                    >
                      <Icon className={cn("h-3.5 w-3.5 shrink-0", st ? stateStyle[st].text : "text-muted")} aria-hidden />
                      <span className="truncate font-medium">{n.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Detail */}
          <div className="p-5 sm:p-6" aria-live="polite">
            <p className="t-eyebrow">Component</p>
            <h3 className="t-h3 mt-2">{node.label}</h3>
            <dl className="mt-4 space-y-3 text-sm">
              {detailFields.map(([k, label]) => (
                <div key={k}>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-subtle">{label}</dt>
                  <dd className="mt-0.5 leading-relaxed text-muted">{node[k]}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Failure scenario mode */}
        <div className="border-t border-line bg-surface-2/40 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <p className="mr-2 font-mono text-xs font-medium uppercase tracking-wider text-fail">Failure scenario</p>
            {system.failures.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={failId === f.id}
                onClick={() => selectFailure(failId === f.id ? null : f.id)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  failId === f.id ? "border-fail bg-fail/10 text-fail" : "border-line bg-surface text-muted hover:text-fg",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {scenario ? (
            <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.4fr]">
              <div>
                <p className="text-sm leading-relaxed text-muted">{scenario.summary}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (done) {
                        setStep(-1);
                        setPlaying(true);
                      } else setPlaying(!running);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-fg px-3.5 py-1.5 text-xs font-medium text-bg"
                  >
                    {running ? <Pause className="h-3.5 w-3.5" aria-hidden /> : <Play className="h-3.5 w-3.5" aria-hidden />}
                    {running ? "Pause" : done ? "Replay" : "Play"}
                  </button>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => {
                      setPlaying(false);
                      goTo(step + 1);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium disabled:opacity-40"
                  >
                    <SkipForward className="h-3.5 w-3.5" aria-hidden /> Step
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setStep(-1);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Reset
                  </button>
                </div>
                <ul className="mt-4 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px]" aria-label="Legend">
                  {(["fail", "retry", "fallback", "log", "human", "ok"] as StepState[]).map((s) => (
                    <li key={s} className={stateStyle[s].text}>
                      ● {stateStyle[s].label.toLowerCase()}
                    </li>
                  ))}
                </ul>
              </div>
              <ol
                ref={logRef}
                aria-label="Simulation log"
                aria-live="polite"
                className="h-48 overflow-y-auto rounded-xl border border-line bg-bg p-3 font-mono text-[11.5px] leading-relaxed"
              >
                {step < 0 && <li className="text-subtle">$ press play to run the simulation…</li>}
                {scenario.steps.slice(0, step + 1).map((s, i) => (
                  <li key={i} className="flex gap-2" style={{ animation: "fadeUp .35s var(--ease-spring) both" }}>
                    <span className="shrink-0 text-subtle">{s.t.padStart(9, " ")}</span>
                    <span className={cn("w-[66px] shrink-0", stateStyle[s.state].text)}>{stateStyle[s.state].label}</span>
                    <span className="text-muted">
                      <span className="text-fg">{pos(s.node).label}</span> · {s.message}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <p className="mt-3 text-sm text-subtle">
              Pick a failure to watch where it occurs, how retries and fallbacks behave, where it is logged, and when a person steps in.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
