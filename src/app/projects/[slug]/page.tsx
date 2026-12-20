import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/CaseStudy";
import { profile, projects } from "@/data/portfolio";
import { projectJsonLd } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params, p = projects.find((x) => x.slug === slug); if (!p) return {};
  return { title: p.title, description: p.outcome, alternates: { canonical: `/projects/${p.slug}/` }, openGraph: { type: "article", title: p.title, description: p.outcome, url: `/projects/${p.slug}/`, images: ["/og.png"] } };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params, p = projects.find((x) => x.slug === slug); if (!p) notFound();
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  return (
    <main className="mx-auto w-full max-w-[900px] px-5 pb-20 pt-8 sm:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd(slug)) }} />
      <Link href="/#architecture" className="mb-10 inline-flex min-h-11 items-center gap-2 text-sm text-body transition-colors hover:text-ink"><ArrowLeft className="size-4" aria-hidden />{profile.name}</Link>
      <CaseStudy project={p} page />
      <Link href={`/projects/${next.slug}/`} className="group mt-12 flex items-center justify-between gap-6 border-y border-line py-8"><span><span className="text-sm">Next case study</span><span className="mt-1 block text-xl font-semibold tracking-tight text-ink">{next.title}</span></span><ArrowRight className="size-5 shrink-0 text-meta transition-transform duration-300 group-hover:translate-x-1 group-hover:text-accent" aria-hidden /></Link>
    </main>
  );
}
