"use client";
import { ArrowUpRight, Check, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { builds, type Build } from "@/data/portfolio";
import { SlidingWindow, TokenBucket } from "@/lib/demo/limiter";
import { choose, type Given } from "@/lib/demo/practice";
import bank from "@/lib/demo/questions";

/* A small, working version of each project. The answers are the projects' own: real refusals, the same limiter, the same picking rule. */
const pill = "min-h-11 rounded-full border border-line-strong px-4 text-sm text-ink transition-colors hover:bg-hover aria-pressed:border-ink/70 aria-pressed:bg-hover";
const Top = ({ children }: { children: React.ReactNode }) => <p className="text-[15px] font-medium text-ink">{children}</p>;

/** What the Developer agent is really told. A null means allowed. */
const ASKS: Array<[string, string | null]> = [
  ["Write the code", null],
  ["Mark my own work as passed", "The developer can only write to its task's working copy."],
  ["Change the rules", "The developer can only write to its task's working copy."],
  ["Read the secret keys", "Secrets and sign-in files are off limits."],
  ["Approve the task", "The developer can't use team.mjs approve."],
  ["Push it to GitHub", "git push isn't allowed. Save work with: team.mjs commit. Merging, pushing and rewriting history are for the user."],
];
function Cheat() {
  const [at, setAt] = useState<number | null>(null), said = at === null ? null : ASKS[at][1];
  return (
    <>
      <Top>You are the Developer agent. What do you try?</Top>
      <div className="mt-4 flex flex-wrap gap-2">{ASKS.map(([ask], i) => <button key={ask} type="button" aria-pressed={at === i} onClick={() => setAt(i)} className={pill}>{ask}</button>)}</div>
      <div aria-live="polite" className="mt-auto min-h-28 pt-5">
        {at === null ? <p className="text-[15px]">Pick one, and get the answer the real guard gives.</p> : (
          <div className="border-t border-line pt-4">
            <p className={`flex items-center gap-2 font-medium ${said ? "text-fault" : "text-live"}`}>{said ? <X className="size-4" aria-hidden /> : <Check className="size-4" aria-hidden />}{said ? "Refused" : "Allowed"}</p>
            <p className={`mt-2 leading-relaxed text-ink ${said ? "font-mono text-[13px]" : "text-[15px]"}`}>{said ?? "That's this agent's job. Others will review and test it."}</p>
          </div>
        )}
      </div>
    </>
  );
}

const LIMIT = 10, SPAN = 10, KEEP = 24;
interface Lane { dots: boolean[]; times: number[]; wait: number }
const empty = (): Lane => ({ dots: [], times: [], wait: 0 });
function Flood() {
  const limiters = useRef<[TokenBucket, SlidingWindow] | null>(null), [lanes, setLanes] = useState<[Lane, Lane]>(() => [empty(), empty()]), [now, setNow] = useState(0);
  const busy = lanes.some((l) => l.times.some((t) => now - t < SPAN));
  useEffect(() => { if (!busy) return; const timer = setInterval(() => setNow(performance.now() / 1000), 200); return () => clearInterval(timer); }, [busy]);
  function send(n: number) {
    const clock = () => performance.now() / 1000;
    const pair = (limiters.current ??= [new TokenBucket(LIMIT, LIMIT / SPAN, clock), new SlidingWindow(LIMIT, SPAN, clock)]), at = clock();
    const next = lanes.map((lane, i) => { const got = Array.from({ length: n }, () => pair[i].allow("you")); return { dots: [...lane.dots, ...got.map((g) => g.allowed)].slice(-KEEP), times: [...lane.times.filter((t) => at - t < SPAN), ...got.filter((g) => g.allowed).map(() => at)], wait: at + (got[n - 1].retryAfter ?? 0) }; });
    setLanes(next as [Lane, Lane]); setNow(at);
  }
  return (
    <>
      <Top>The limit is 10 requests in 10 seconds. Try to get more through.</Top>
      <div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => send(1)} className={pill}>Send one</button><button type="button" onClick={() => send(12)} className={pill}>Send 12 at once</button></div>
      <div className="mt-6 grid gap-5">
        {["Token bucket", "Sliding window"].map((name, i) => { const lane = lanes[i], through = lane.times.filter((t) => now - t < SPAN).length, wait = lane.wait - now; return (
          <div key={name} data-lane={name}>
            <p className="flex items-baseline justify-between gap-3 text-sm"><span className="font-medium text-ink">{name}</span><span className={`tabular-nums ${through > LIMIT ? "text-accent" : ""}`}>{through} through in 10 s</span></p>
            <div aria-hidden className="mt-2.5 flex h-4 gap-1 sm:gap-1.5">{Array.from({ length: KEEP }, (_, d) => { const ok = lane.dots[d]; return <span key={d} className={`h-full flex-1 rounded-[3px] ${ok === undefined ? "bg-disc/40" : ok ? "bg-fill" : "border-[1.5px] border-fault"}`} />; })}</div>
            <p className="mt-2 text-[13px]">{!lane.dots.length ? "Waiting for your first request." : lane.dots.at(-1) || wait <= 0 ? "The next one may go now." : `Refused. Come back in ${wait.toFixed(1)} s.`}</p>
          </div>
        ); })}
      </div>
      <p className="mt-auto pt-5 text-[15px]">Send 12, wait a few seconds, then send 12 more. The two rules part ways.</p>
    </>
  );
}

const LEVEL = ["", "Easy", "Medium", "Hard"];
const rich = (s: string) => s.split("`").map((part, i) => (i % 2 ? <code key={i} className="font-mono text-[0.92em] text-ink">{part}</code> : part));
function Quiz() {
  const [answers, setAnswers] = useState<Given[]>([]), [pick, setPick] = useState<number | null>(null), next = useMemo(() => choose(bank.topics, bank.questions, answers), [answers]), head = useRef<HTMLParagraphElement>(null);
  if (!next) return <><Top>Time to stop asking</Top><p className="mt-3">Every topic was missed three times in a row. The app now sends you back to the lessons, because more questions wouldn&apos;t teach anything.</p><button type="button" className={`${pill} mt-5 self-start`} onClick={() => setAnswers([])}>Start again</button></>;
  const { q, why } = next, done = pick !== null, right = pick === q.answer;
  return (
    <>
      <p ref={head} tabIndex={-1} className="text-[15px] font-medium text-ink outline-none">What does this print?</p>
      <p className="mt-1 text-sm">{bank.topics.find((t) => t.id === q.topic)?.name}, {LEVEL[q.level].toLowerCase()}. {why}.</p>
      <pre tabIndex={0} className="mt-4 overflow-x-auto rounded-xl border border-line bg-canvas p-4 font-mono text-[13px] leading-relaxed text-ink">{q.code}</pre>
      <div className="mt-3 flex flex-wrap gap-2">{q.options.map((o, i) => <button key={o} type="button" disabled={done} onClick={() => setPick(i)} className={`${pill} font-mono text-[13px]! ${done && i === q.answer ? "border-live! text-live!" : done && i === pick ? "border-fault! text-fault!" : ""}`}>{o}{done && i === q.answer && <Check className="ml-1.5 inline size-4" aria-label="right answer" />}{done && i === pick && !right && <X className="ml-1.5 inline size-4" aria-label="your answer" />}</button>)}</div>
      <div aria-live="polite" className="mt-auto min-h-28 pt-5">
        {done ? (
          <div className="flex flex-col items-start gap-3 border-t border-line pt-4 sm:flex-row sm:justify-between sm:gap-6">
            <p className="text-[15px] leading-relaxed"><span className={`font-medium ${right ? "text-live" : "text-fault"}`}>{right ? "Right." : "Not this one."}</span> {rich(right ? q.why : q.beliefs[pick])}</p>
            <button type="button" className={`${pill} shrink-0`} onClick={() => { setAnswers([...answers, { q, right }]); setPick(null); head.current?.focus({ preventScroll: true }); }}>Next question</button>
          </div>
        ) : <p className="text-[15px]">{answers.length ? `${answers.filter((a) => a.right).length} of ${answers.length} right so far.` : "Get it wrong on purpose, and see what it asks next."}</p>}
      </div>
    </>
  );
}

const DEMO: Record<Build["id"], () => React.ReactNode> = { "ai-team": Cheat, "rate-limiter": Flood, mastery: Quiz };

export function Projects() {
  return (
    <section id="projects" className="wrap pt-28" aria-labelledby="projects-title">
      <h2 id="projects-title" className="text-3xl sm:text-4xl">Projects you can try</h2>
      <p className="mt-3 max-w-[60ch]">Each one starts from a costly problem, shows what I counted, and comes with a small working version.</p>
      <div className="mt-10 border-b border-line">
        {builds.map((b) => { const Demo = DEMO[b.id]; return (
          <article key={b.id} id={`project-${b.id}`} className="grid scroll-mt-24 gap-8 border-t border-line py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-14 lg:py-12">
            <div className="flex flex-col items-start">
              <p className="label">{b.kind}</p>
              <h3 className="mt-3 text-2xl sm:text-[2rem] sm:leading-tight">{b.name}</h3>
              <h4 className="mt-6 text-sm font-medium text-fault">The problem</h4>
              <p className="mt-1.5 max-w-[46ch] text-lg leading-relaxed text-ink">{b.problem}</p>
              <h4 className="mt-5 text-sm font-medium text-live">What it does</h4>
              <p className="mt-1.5 max-w-[50ch] leading-relaxed">{b.does}</p>
              <h4 className="mt-5 text-sm font-medium text-accent">The proof</h4>
              <p className="mt-1.5 max-w-[50ch] text-[15px] leading-relaxed">{b.proof}</p>
              <div className="mt-7 flex flex-wrap gap-2">
                <a href={b.demo.href} className="btn-go">{b.demo.label}<ArrowUpRight className="size-4" aria-hidden /></a>
                <a href={b.source.href} className="btn">{b.source.label}<span className="sr-only">: {b.name} on GitHub</span></a>
              </div>
            </div>
            <div className="panel flex min-h-[23rem] min-w-0 flex-col p-5 sm:p-7"><Demo /></div>
          </article>
        ); })}
      </div>
      <p className="mt-5 max-w-[80ch] text-sm">These are personal projects, not connected to, sponsored by or endorsed by any employer. I built them with AI coding agents: I set the requirements, made the design decisions and reviewed the results.</p>
    </section>
  );
}
