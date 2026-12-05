import { cn } from "@/lib/utils";

interface SectionProps {
  id: string;
  eyebrow: string;
  /** A string or an array of lines. Each line slides up from a mask when it enters view. */
  title: string | string[];
  lead?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function Section({ id, eyebrow, title, lead, children, className }: SectionProps) {
  const lines = Array.isArray(title) ? title : [title];
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn("relative mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 md:py-28", className)}
    >
      <header className="mb-10 max-w-4xl md:mb-14">
        <p className="section-eyebrow t-eyebrow mb-6 flex items-center gap-3" data-reveal>
          <span className="h-2 w-2 rounded-full bg-warm" aria-hidden />
          {eyebrow}
        </p>
        <h2 id={`${id}-title`} className="t-h2 text-balance" data-reveal-lines>
          {lines.map((l, i) => (
            <span key={i} className="line" style={{ ["--i" as string]: i }}>
              <span>{l}</span>
            </span>
          ))}
        </h2>
        {lead ? (
          <p className="t-lead mt-7 max-w-2xl text-pretty" data-reveal>
            {lead}
          </p>
        ) : null}
      </header>
      {children}
    </section>
  );
}
