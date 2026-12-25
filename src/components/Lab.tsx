"use client";
import { Check, Minus, Plus, X } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

/* One small experiment per case study. Each lets the visitor test the decision the project turns on.
   The rules are the project's own; the examples are illustrations. */
const pill = "min-h-11 rounded-full border border-line-strong px-4 text-sm text-body transition-colors hover:text-ink aria-pressed:border-ink/70 aria-pressed:bg-hover aria-pressed:text-ink";
const Say = ({ children }: { children: React.ReactNode }) => <p aria-live="polite" className="mt-6 min-h-[4.75rem] border-t border-line pt-4 text-[15px] leading-relaxed text-ink sm:min-h-[3.25rem]">{children}</p>;

/** Evaluation: the answer alone says that it failed. The trace says where, and what kind of failure it is. */
function FindTheFailure() {
  const [full, setFull] = useState(false), [pick, setPick] = useState<number | null>(null);
  const steps = [
    ["Plan", "Count the claims denied last week.", "This step is fine. The plan matches the question."],
    ["Look up", "Found the claims table and its date column.", "This step is fine. It found the right table."],
    ["Tool call", "Ran the query for last month.", "Found it. The plan said last week and the query said last month. The tool worked, but the agent called it with the wrong dates, so the fix belongs in how the call is built."],
    ["Answer", "Reported the number it was given.", "The answer is wrong, but this step did its job. It repeated what the query returned, so the cause is earlier."],
  ] as const;
  return (
    <>
      <p className="text-sm">Illustrative run. The question was “How many claims were denied last week?” and the answer was wrong.</p>
      <div role="group" aria-label="What you can see" className="mt-5 flex flex-wrap gap-2">
        <button type="button" aria-pressed={!full} onClick={() => { setFull(false); setPick(null); }} className={pill}>Answer only</button><button type="button" aria-pressed={full} onClick={() => setFull(true)} className={pill}>Full trace</button>
      </div>
      <ol className="mt-5 grid gap-2.5 sm:grid-cols-4">
        {steps.map(([name, did], i) => { const shown = full || i === 3, bad = full && pick === 2 && i === 2; return (
          <li key={name}><button type="button" disabled={!full} aria-pressed={pick === i} onClick={() => setPick(i)} className={`flex h-full min-h-16 w-full flex-col rounded-xl border p-3.5 text-left transition-colors sm:min-h-32 ${shown ? "border-line-strong bg-canvas" : "border-dashed border-line-strong"} enabled:hover:bg-hover ${bad ? "border-fault! bg-fault/10!" : "aria-pressed:border-ink/70"}`}>
            <span className={`flex w-full items-center justify-between text-sm font-medium ${shown ? "text-ink" : "text-meta"}`}>{name}{(bad || (!full && i === 3)) && <X className="size-4 text-fault" aria-label="failed" />}{full && pick === i && i !== 2 && <Check className="size-4 text-accent" aria-label="fine" />}</span>
            <span className="mt-1.5 text-[13px] leading-snug text-body">{shown ? did : "Not recorded"}</span>
          </button></li>
        ); })}
      </ol>
      <Say>{!full ? "You were told the answer is wrong. Nothing here shows which step to fix." : pick === null ? "Now every step is recorded. Which one would you fix?" : steps[pick][2]}</Say>
    </>
  );
}

/** Clinical: try to get something past the line. */
function CrossTheLine() {
  const items = [
    ["A patient record", false, "Stopped. Protected health information stays in the Snowflake layer. This path never carries a patient record to the AI reviewer."],
    ["A raw clinical file", false, "Stopped. SQL and Python check files inside the warehouse, so the check goes to the data and the data doesn’t move."],
    ["An aggregated summary", true, "It passes. The AI reviewer sees aggregated results instead of individual records. The cost is a less specific explanation, and here that is the right trade."],
    ["A flagged issue", true, "It passes, as aggregated data. The checks decide what is inconsistent. The AI reviewer only explains it, and an analyst makes the decision."],
  ] as const;
  const [pick, setPick] = useState<number | null>(null), ok = pick !== null && items[pick][1];
  return (
    <>
      <p className="text-sm">Choose something and try to send it to the AI reviewer.</p>
      <div role="group" aria-label="Send to the AI reviewer" className="mt-5 flex flex-wrap gap-2">{items.map(([name], i) => <button key={name} type="button" aria-pressed={pick === i} onClick={() => setPick(i)} className={pill}>{name}</button>)}</div>
      <div aria-hidden className="relative mt-6 grid h-36 grid-cols-[3fr_2fr] overflow-hidden rounded-xl border border-line-strong font-mono text-xs text-meta">
        <span className="border-r-2 border-ink/60 bg-canvas p-3.5">Snowflake layer</span><span className="p-3.5 text-right">AI reviewer on Bedrock</span>
        {pick !== null && <motion.span key={pick} initial={{ left: "4%", x: "0%", opacity: 0 }} animate={ok ? { left: "96%", x: "-100%", opacity: 1 } : { left: ["4%", "60%", "57%"], x: ["0%", "-100%", "-100%"], opacity: 1 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute top-[4.25rem] flex items-center gap-2 whitespace-nowrap rounded-2xl max-sm:top-14 max-sm:w-[35%] max-sm:flex-col max-sm:items-start max-sm:gap-1 max-sm:whitespace-normal max-sm:px-2 max-sm:leading-tight [&>svg]:shrink-0 sm:rounded-full border bg-card px-3.5 py-2 text-ink max-sm:text-[11px] ${ok ? "border-accent" : "border-fault"}`}>{ok ? <Check className="size-3.5 text-accent" /> : <X className="size-3.5 text-fault" />}{items[pick][0]}</motion.span>}
      </div>
      <Say>{pick === null ? "Two of these get through. The line isn’t a prompt asking the model to behave. It is where the data is allowed to go." : items[pick][2]}</Say>
    </>
  );
}

/** Black Swan: take models away and see which work moves, and which work refuses to. */
function RunOut() {
  const models = ["AI writer", "AI reviewer", "Backup model", "Local model"], the = (m: string) => `the ${m.replace(/^[BL]/, (c) => c.toLowerCase())}`, The = (m: string) => `T${the(m).slice(1)}`, [out, setOut] = useState<string[]>([]), up = (list: string[]) => list.find((m) => !out.includes(m)) ?? null;
  const writer = up(["AI writer", "AI reviewer", "Backup model"]), reviewer = writer && up(["AI reviewer", "Backup model", "AI writer"].filter((m) => m !== writer)), small = up(["Local model", "Backup model", "AI reviewer", "AI writer"]);
  const lanes = [["Write", writer], ["Review", reviewer], ["Simple", small]] as const;
  const say = !out.length ? "Everything is available. The AI writer drafts, and a model that didn’t write it does the review."
    : !small ? "All four are out, so everything waits. Nothing is faked, and work resumes when a model is back."
    : !writer ? "Writing waits. The small local model keeps the simple steps moving, but it isn’t trusted to write, so nothing is faked."
    : !reviewer ? `${The(writer)} could review its own work, but that isn’t a review. The draft stays blocked until another model is back.`
    : `${out.map((m, i) => (i ? the(m) : The(m))).join(" and ")} ${out.length > 1 ? "are" : "is"} out. ${The(writer)} writes, ${the(reviewer)} reviews, and the log shows which model did what.`;
  return (
    <>
      <p className="text-sm">Switch models off, as if they had reached their limit. This is a simplified version of the routing.</p>
      <div className="mt-5 overflow-hidden rounded-xl border border-line-strong">
        <div aria-hidden className="grid grid-cols-[minmax(0,2.3fr)_repeat(3,minmax(0,1fr))] border-b border-line bg-canvas px-3 py-2.5 font-mono text-[11px] text-meta sm:px-4 sm:text-xs"><span>Model</span>{lanes.map(([l]) => <span key={l} className="text-center">{l}</span>)}</div>
        {models.map((m) => { const off = out.includes(m); return (
          <div key={m} className="grid grid-cols-[minmax(0,2.3fr)_repeat(3,minmax(0,1fr))] items-center border-b border-line px-3 last:border-0 sm:px-4">
            <button type="button" role="switch" aria-checked={!off} onClick={() => setOut(off ? out.filter((x) => x !== m) : [...out, m])} className={`flex min-h-12 items-center gap-2.5 text-left text-sm transition-colors ${off ? "text-meta line-through" : "text-ink"}`}>
              <span aria-hidden className={`flex h-5 w-9 shrink-0 items-center rounded-full border p-0.5 transition-colors ${off ? "border-line-strong" : "justify-end border-accent bg-accent/20"}`}><motion.span layout className={`size-3.5 rounded-full ${off ? "bg-meta" : "bg-accent"}`} /></span>{m}
            </button>
            {lanes.map(([l, who]) => <span key={l} aria-hidden className="grid h-12 place-items-center">{who === m ? <motion.span layoutId={`lane-${l}`} transition={{ type: "spring", stiffness: 260, damping: 28 }} className="size-4 rounded-full bg-accent" /> : <span className="size-1 rounded-full bg-line-strong" />}</span>)}
          </div>
        ); })}
      </div>
      <Say>{say}</Say>
    </>
  );
}

/** Modernization: move the rules one at a time, and change your mind whenever you like. */
function MoveOne() {
  const order = [2, 5, 8, 1, 4], [n, setN] = useState(2), moved = order.slice(0, n);
  const Block = ({ i, on }: { i: number; on: boolean }) => <motion.span layoutId={`rule-${i}`} transition={{ type: "spring", stiffness: 220, damping: 28 }} className={`block size-9 sm:size-10 ${on ? "rounded-xl border border-accent bg-card" : "rounded-[5px] bg-line-strong"}`} />;
  return (
    <>
      <p className="text-sm">Each block is one piece of the claims rules. Move them at your own pace.</p>
      <div aria-hidden className="mt-5 grid w-fit grid-cols-2 gap-6 sm:gap-20">
        <div><div className="grid w-fit grid-cols-3 gap-1.5 rounded-xl border border-line-strong p-2.5">{Array.from({ length: 12 }, (_, i) => <span key={i} className="size-9 rounded-[5px] border border-dashed border-line-strong sm:size-10">{!moved.includes(i) && <span className="-m-px block">{Block({ i, on: false })}</span>}</span>)}</div><p className="mt-3 font-mono text-xs text-meta">Legacy rules</p></div>
        <div><div className="grid min-h-[184px] w-fit grid-cols-2 content-center gap-x-5 gap-y-4 sm:min-h-[200px] sm:grid-cols-3">{order.map((i) => <span key={i} className="size-9 rounded-xl border border-dashed border-line-strong sm:size-10">{moved.includes(i) && <span className="-m-px block">{Block({ i, on: true })}</span>}</span>)}</div><p className="mt-3 font-mono text-xs text-meta">Services on AWS</p></div>
      </div>
      <div className="mt-6 flex flex-wrap gap-2"><button type="button" disabled={n === order.length} onClick={() => setN(n + 1)} className="btn disabled:opacity-45"><Plus className="size-4" aria-hidden />Move one</button><button type="button" disabled={!n} onClick={() => setN(n - 1)} className="btn disabled:opacity-45"><Minus className="size-4" aria-hidden />Roll one back</button></div>
      <Say>{!n ? "Everything is back on the old rules, and claims never stopped. That is what makes the next try cheap." : n === order.length ? "Five pieces moved, five small releases. The rest can wait until they are worth moving." : `${n} moved. Both systems run side by side for a while. That costs more to operate, but you can roll back one release without touching the rest.`}</Say>
    </>
  );
}

const LABS: Record<string, [string, () => React.ReactNode]> = { evaluation: ["Find the step that failed", FindTheFailure], clinical: ["Try to get a patient record past the line", CrossTheLine], "black-swan": ["Make the models run out", RunOut], modernization: ["Move the system without stopping it", MoveOne] };
export function Lab({ id, heading: Heading }: { id: string; heading: "h2" | "h3" }) {
  const [title, Body] = LABS[id];
  return <section className="panel lab mt-8 p-5 sm:p-8"><Heading className="text-xl">{title}</Heading><div className="mt-2"><Body /></div></section>;
}
