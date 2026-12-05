import { philosophy } from "@/content/profile";
import { Section } from "@/components/ui/Section";

const glance = [
  { k: "Role", v: "Technical Lead | AI Engineer | Forward Deployed Engineer at IBM, Atlanta." },
  { k: "Specialty", v: "Applied and agentic AI on enterprise data, backed by solid backend and data engineering." },
  { k: "Domains", v: "Healthcare | Agentic AI | Finance: clinical data, production AI agents, claims payments and payment integrity." },
  { k: "Background", v: "5+ years in healthcare data and AI; M.S. Information Systems, Georgia State." },
];

/** "How I work": principles plus a ten-second summary for recruiters. */
export function About() {
  return (
    <Section id="approach" eyebrow="How I work" title={["Four principles,", "one standard: production."]}>
      <div className="grid gap-14 lg:grid-cols-[1.3fr_1fr]">
        <ol className="grid gap-4 sm:grid-cols-2">
          {philosophy.principles.map((p, i) => (
            <li
              key={p.title}
              className="panel group relative overflow-hidden p-7 transition-transform duration-500 [transition-timing-function:var(--ease-spring)] hover:-translate-y-1"
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}
            >
              <div
                className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full opacity-0 blur-2xl transition-opacity duration-700 group-hover:opacity-100"
                style={{ background: "var(--glow)" }}
                aria-hidden
              />
              <span className="condensed text-5xl text-accent">0{i + 1}</span>
              <h3 className="t-h3 mt-4">{p.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{p.body}</p>
            </li>
          ))}
        </ol>
        <div data-reveal>
          <p className="t-eyebrow mb-4">In ten seconds</p>
          <dl className="divide-y divide-line border-y border-line">
            {glance.map((g) => (
              <div key={g.k} className="py-5">
                <dt className="font-mono text-xs uppercase tracking-wider text-subtle">{g.k}</dt>
                <dd className="mt-1.5 text-[17px] leading-relaxed">{g.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Section>
  );
}
