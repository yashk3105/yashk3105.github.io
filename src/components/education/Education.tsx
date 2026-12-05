import { GraduationCap, Mic } from "lucide-react";
import { education, recognition } from "@/content/profile";
import { visible } from "@/lib/visibility";
import { Section } from "@/components/ui/Section";
import { PendingBadge } from "@/components/ui/PendingBadge";

export function Education() {
  const eds = visible(education);
  const recs = visible(recognition);
  return (
    <Section id="education" eyebrow="Education & recognition" title="Education">
      <div className="grid gap-4 md:grid-cols-2">
        {eds.map((e, i) => (
          <article key={e.id} className="panel flex gap-5 p-7 sm:p-9" data-reveal style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-surface-2 text-accent">
              <GraduationCap className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h3 className="condensed text-4xl uppercase leading-[0.95] sm:text-5xl">{e.school}</h3>
              <p className="mt-3 text-lg font-medium">{e.degree}</p>
              {e.focus && <p className="mt-1 text-sm text-muted">{e.focus}</p>}
              {e.dates && <p className="mt-2 font-mono text-xs text-subtle">{e.dates}</p>}
              <PendingBadge status={e.status} className="mt-2" />
            </div>
          </article>
        ))}
      </div>
      {recs.length > 0 && (
        <div className="mt-10" data-reveal>
          <p className="t-eyebrow mb-4">Leadership & communication</p>
          <ul className="grid gap-4 md:grid-cols-2">
            {recs.map((r) => (
              <li key={r.id} className="panel-2 flex gap-4 p-5">
                <Mic className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <div>
                  <p className="font-medium">{r.title}</p>
                  <p className="mt-1 text-sm text-muted">{r.body}</p>
                  <PendingBadge status={r.status} className="mt-2" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}
