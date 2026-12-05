import { IdentityCard } from "./IdentityCard";
import { competencies, philosophy } from "@/content/profile";

/** "About": the hanging ID badge beside the engineering philosophy. */
export function Overview() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-28">
      <div className="grid items-start gap-16 lg:grid-cols-[380px_1fr] lg:gap-24">
        <div className="lg:sticky lg:top-16" data-reveal>
          <IdentityCard />
        </div>
        <div>
          <p className="section-eyebrow t-eyebrow mb-6 flex items-center gap-3" data-reveal>
            <span className="h-2 w-2 rounded-full bg-warm" aria-hidden />
            About
          </p>
          <h2 id="about-title" className="t-h2 text-balance" data-reveal-lines>
            {["I build systems where", "engineering decisions", "have real business", "consequences."].map((l, i) => (
              <span key={i} className="line" style={{ ["--i" as string]: i }}>
                <span>{l}</span>
              </span>
            ))}
          </h2>
          {philosophy.body.map((p) => (
            <p key={p.slice(0, 20)} className="t-lead mt-7 max-w-2xl" data-reveal>
              {p}
            </p>
          ))}

          <ul className="mt-14 border-t border-line">
            {competencies.map((c, i) => (
              <li
                key={c.id}
                className="group grid gap-2 border-b border-line py-7 sm:grid-cols-[2.5rem_1fr]"
                data-reveal
                style={{ ["--reveal-delay" as string]: `${i * 70}ms` }}
              >
                <span className="mt-2.5 h-2.5 w-2.5 rounded-full bg-warm shadow-[0_0_16px_var(--warm)] transition-transform group-hover:scale-125" aria-hidden />
                <div>
                  <h3 className="t-h3">{c.title}</h3>
                  <p className="mt-2 max-w-2xl leading-relaxed text-muted">{c.approach}</p>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {c.signals.map((s) => (
                      <li key={s} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] text-subtle">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
