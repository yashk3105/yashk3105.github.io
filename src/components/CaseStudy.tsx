import { Activity, ArrowUpRight, Layers, ShieldCheck } from "lucide-react";
import type { CaseStudy as Project } from "@/data/portfolio";
import { Github } from "./BrandIcons";
import { Diagram } from "./Diagram";
import { Lab } from "./Lab";

const ICON = { Scalability: Layers, Reliability: ShieldCheck, Observability: Activity } as const;

/** Used in the drawer and on the project's own page. */
export function CaseStudy({ project: p, page = false }: { project: Project; page?: boolean }) {
  const Title = page ? "h1" : "h2", Head = page ? "h2" : "h3";
  const payoff = p.summary.impact[p.summary.lead], rest = p.summary.impact.filter((i) => i !== payoff);
  const links = [{ href: p.links.demo, label: "Live demo" }, { href: p.links.github, label: "Source on GitHub" }, { href: p.links.writeup, label: "Technical write-up" }].filter((l) => l.href);
  return (
    <article className={page ? "" : "px-5 pb-12 pt-8 sm:px-10 sm:pt-10"}>
      <p className="label pr-14">{[p.domain, p.timeframe].filter(Boolean).join(" · ")}</p>
      <Title className="mt-3 pr-10 text-3xl leading-tight sm:text-4xl">{p.title}</Title>
      <p className="mt-4 max-w-[60ch] text-lg leading-relaxed">{p.outcome}</p>
      <p className="mt-5 max-w-[60ch] border-l-2 border-accent pl-4 text-lg leading-relaxed text-ink"><span className="sr-only">Main result: </span>{payoff}</p>
      <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">{p.tags.map((t) => <li key={t} className="chip">{t}</li>)}</ul>
      <Lab id={p.id} heading={Head} />

      <Head className="mt-12 text-xl">Executive summary</Head>
      <div className="mt-4 grid gap-x-10 gap-y-6 sm:grid-cols-2">
        <div><p className="text-sm font-medium text-ink">Problem</p><p className="mt-1.5 leading-relaxed">{p.summary.problem}</p></div>
        <div><p className="text-sm font-medium text-ink">Constraints</p><p className="mt-1.5 leading-relaxed">{p.summary.constraints}</p></div>
      </div>
      <p className="mt-6 text-sm font-medium text-ink">Also changed</p>
      <ul className="mt-2 divide-y divide-line border-y border-line">{rest.map((i) => <li key={i} className="py-3 text-ink">{i}</li>)}</ul>

      <Head className="mt-12 text-xl">System architecture</Head>
      <p className="mb-4 mt-2 text-sm">Choose a part to see why it was built that way.</p>
      <Diagram project={p} />

      <Head className="mt-12 text-xl">Engineering deep dive</Head>
      <ul className="mt-4 grid gap-6 sm:grid-cols-3">
        {p.deepDive.map((d) => { const Icon = ICON[d.topic]; return <li key={d.topic}><p className="flex items-center gap-2 font-mono text-xs text-meta"><Icon className="size-3.5" aria-hidden />{d.topic}</p><p className="mt-2 font-medium text-ink">{d.title}</p><p className="mt-1.5 text-sm leading-relaxed">{d.body}</p></li>; })}
      </ul>

      {links.length > 0 && <div className="mt-10 flex flex-wrap gap-3">{links.map((l) => <a key={l.label} href={l.href!} target="_blank" rel="noopener" className={l.href === p.links.demo ? "btn-go" : "btn"}>{l.href!.includes("github.com") && <Github className="size-4" aria-hidden />}{l.label}<ArrowUpRight className="size-4" aria-hidden /></a>)}</div>}
      <p className="mt-8 text-sm text-meta">{p.note}</p>
    </article>
  );
}
