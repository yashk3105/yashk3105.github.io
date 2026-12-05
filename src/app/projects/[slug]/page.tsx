import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { projects } from "@/content/projects";
import { metrics } from "@/content/profile";
import { skills } from "@/content/skills";
import { visible } from "@/lib/visibility";
import { caseStudyJsonLd } from "@/lib/seo";
import { PendingBadge } from "@/components/ui/PendingBadge";
import { ClinicalDiagram } from "@/components/projects/ClinicalDiagram";
import { WorkflowCompare } from "@/components/projects/WorkflowCompare";
import { Counter } from "@/components/impact/Counter";
import { PreviewBanner } from "@/components/ui/PreviewBanner";

export const dynamicParams = false;

export function generateStaticParams() {
  return visible(projects).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.tagline,
    alternates: { canonical: `/projects/${p.slug}/` },
    openGraph: { title: p.title, description: p.tagline, url: `/projects/${p.slug}/`, type: "article" },
  };
}

const sections = [
  { id: "problem", label: "Problem" },
  { id: "context", label: "Business context" },
  { id: "role", label: "My role" },
  { id: "solution", label: "Solution" },
  { id: "architecture", label: "Architecture" },
  { id: "decisions", label: "Key decisions" },
  { id: "security", label: "Security & reliability" },
  { id: "tradeoffs", label: "Tradeoffs" },
  { id: "results", label: "Results" },
  { id: "lessons", label: "Lessons" },
];

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const list = visible(projects);
  const p = list.find((x) => x.slug === slug);
  if (!p) notFound();
  const i = list.indexOf(p);
  const next = list[(i + 1) % list.length];
  const results = visible(metrics).filter((m) => p.results.includes(m.id));
  const relatedSkills = visible(skills).filter((s) => s.projects.includes(p.id));
  const jsonLd = caseStudyJsonLd(p.slug);

  const toc = sections.filter((s) => {
    if (s.id === "results") return results.length > 0;
    if (s.id === "architecture") return p.id === "clinical-agentic-ai" || p.id === "workflow-automation";
    if (s.id === "decisions") return p.decisions.length > 0;
    if (s.id === "security") return p.security.length > 0;
    if (s.id === "tradeoffs") return p.tradeoffs.length > 0;
    if (s.id === "lessons") return p.lessons.length > 0;
    return true;
  });

  const prose = (id: string, title: string, body: React.ReactNode) => (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24 border-t border-line py-10">
      <h2 id={`${id}-h`} className="t-eyebrow mb-4 !text-accent">
        {title}
      </h2>
      {body}
    </section>
  );

  return (
    <article className="mx-auto max-w-6xl px-5 pb-24 pt-28 sm:px-8">
      <PreviewBanner />
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      <Link href="/#projects" className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" aria-hidden /> All projects
      </Link>

      <header className="mt-10 max-w-3xl">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-accent">Case study {p.index}</span>
          <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-subtle">
            {p.label === "Illustrative" ? "Illustrative diagrams" : p.label}
          </span>
          <PendingBadge status={p.status} />
        </div>
        <h1 className="t-h2 mt-4 text-balance">{p.title}</h1>
        <p className="t-lead mt-5">{p.tagline}</p>
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-[200px_1fr]">
        <nav aria-label="On this page" className="hidden lg:block">
          <ul className="sticky top-24 space-y-2 border-l border-line pl-4 text-sm">
            {toc.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-subtle transition-colors hover:text-fg">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0">
          <div className="panel-2 mb-2 flex gap-3 p-4 text-sm text-muted">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ok" aria-hidden />
            <p>{p.confidentiality}</p>
          </div>

          {prose("problem", "Problem", <p className="text-lg leading-relaxed">{p.problem}</p>)}
          {prose("context", "Business context", <p className="leading-relaxed text-muted">{p.context}</p>)}
          {prose("role", "My role", <p className="leading-relaxed text-muted">{p.role}</p>)}
          {prose(
            "solution",
            "Solution",
            <>
              <p className="leading-relaxed text-muted">{p.solution}</p>
              <p className="t-eyebrow mb-2 mt-6">Technology</p>
              <ul className="flex flex-wrap gap-1.5">
                {visible(p.stack).map((s) => (
                  <li key={s.name} className="rounded-md border border-line bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-muted">
                    {s.name}
                    {s.status === "pending" && <span className="ml-1 text-warn">(pending)</span>}
                  </li>
                ))}
              </ul>
            </>,
          )}
          {p.id === "clinical-agentic-ai" && prose("architecture", "Architecture (illustrative)", <ClinicalDiagram />)}
          {p.id === "workflow-automation" && prose("architecture", "Before & after", <WorkflowCompare />)}
          {p.decisions.length > 0 &&
            prose(
              "decisions",
              "Key engineering decisions",
              <ol className="grid gap-3 sm:grid-cols-2">
                {p.decisions.map((d, n) => (
                  <li key={d.title} className="panel p-5">
                    <span className="font-mono text-xs text-accent">D{n + 1}</span>
                    <h3 className="mt-2 font-medium">{d.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{d.body}</p>
                  </li>
                ))}
              </ol>,
            )}
          {p.security.length > 0 &&
            prose(
              "security",
              "Security & reliability",
              <ul className="space-y-2">
                {p.security.map((s) => (
                  <li key={s} className="flex gap-3 text-[15px]">
                    <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-ok" aria-hidden />
                    {s}
                  </li>
                ))}
              </ul>,
            )}
          {p.tradeoffs.length > 0 &&
            prose(
              "tradeoffs",
              "Challenges & tradeoffs",
              <ul className="space-y-3">
                {p.tradeoffs.map((t) => (
                  <li key={t} className="border-l-2 border-accent/40 pl-4 text-[15px] leading-relaxed text-muted">
                    {t}
                  </li>
                ))}
              </ul>,
            )}
          {results.length > 0 &&
            prose(
              "results",
              "Measurable results",
              <ul className="grid gap-3 sm:grid-cols-2">
                {results.map((m) => (
                  <li key={m.id} className="panel p-5">
                    <p className="font-display text-4xl font-semibold tracking-tight">
                      <Counter value={m.value} prefix={m.prefix} suffix={m.suffix} />
                    </p>
                    <p className="mt-1 font-medium">{m.label}</p>
                    <p className="mt-2 text-sm text-muted">{m.measures}</p>
                    <PendingBadge status={m.status} className="mt-3" />
                  </li>
                ))}
              </ul>,
            )}
          {p.lessons.length > 0 &&
            prose(
              "lessons",
              "Lessons learned",
              <ul className="space-y-3">
                {p.lessons.map((l) => (
                  <li key={l} className="text-lg leading-relaxed">
                    “{l}”
                  </li>
                ))}
              </ul>,
            )}

          {relatedSkills.length > 0 && (
            <div className="border-t border-line py-10">
              <p className="t-eyebrow mb-3">Skills used</p>
              <ul className="flex flex-wrap gap-1.5">
                {relatedSkills.map((s) => (
                  <li key={s.id} className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted">
                    {s.name}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {p.links.length > 0 && (
            <ul className="flex flex-wrap gap-3 border-t border-line py-10">
              {p.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-accent underline-offset-4 hover:underline">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          )}

          {next && next.id !== p.id && (
            <Link
              href={`/projects/${next.slug}/`}
              className="group panel mt-6 flex items-center justify-between gap-4 p-6 transition-colors hover:border-line-strong"
            >
              <span>
                <span className="t-eyebrow">Next case study</span>
                <span className="mt-1 block font-display text-xl font-semibold tracking-tight">{next.title}</span>
              </span>
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
