import { BookOpen, Dumbbell, Footprints, Mic, Mountain, Trophy } from "lucide-react";
import { interests } from "@/content/profile";
import { visible } from "@/lib/visibility";
import { Section } from "@/components/ui/Section";
import { PendingBadge } from "@/components/ui/PendingBadge";

const icons: Record<string, typeof Dumbbell> = {
  powerlifting: Dumbbell,
  running: Footprints,
  outdoors: Mountain,
  tennis: Trophy,
  speaking: Mic,
  reading: BookOpen,
};

/** Hidden until interests are confirmed (or in preview builds). No personal photos without permission. */
export function Beyond() {
  const list = visible(interests);
  if (!list.length) return null;
  return (
    <Section
      id="beyond"
      eyebrow="Beyond the terminal"
      title="The person behind the pull requests."
      lead="The habits that make good systems (discipline, curiosity, resilience) don't stop at the keyboard."
    >
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((it, i) => {
          const Icon = icons[it.id] ?? Trophy;
          return (
            <li
              key={it.id}
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}
              className="group panel relative overflow-hidden p-6 transition-transform duration-500 [transition-timing-function:var(--ease-spring)] hover:-translate-y-1"
            >
              <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" style={{ background: "radial-gradient(80% 60% at 100% 0%, var(--glow), transparent 70%)" }} aria-hidden />
              <div className="relative flex items-center justify-between">
                <Icon className="h-5 w-5 text-accent" aria-hidden />
                <span className="font-mono text-[10px] uppercase tracking-wider text-subtle">{it.trait}</span>
              </div>
              <h3 className="relative mt-8 font-display text-lg font-semibold tracking-tight">{it.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-muted">{it.body}</p>
              <PendingBadge status={it.status} className="relative mt-3" />
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
