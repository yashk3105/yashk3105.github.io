import { ArrowUpRight, FileText, Mail } from "lucide-react";
import { Github, Linkedin } from "@/components/ui/BrandIcons";
import { getEmail, getLink, site } from "@/data/site";
import { asset } from "@/lib/utils";
import { CopyEmail } from "./CopyEmail";

export function Contact() {
  const email = getEmail();
  const items = [
    { link: getLink("linkedin"), Icon: Linkedin, sub: "Professional profile" },
    { link: getLink("github"), Icon: Github, sub: "Code & projects" },
    { link: getLink("resume"), Icon: FileText, sub: "PDF" },
  ].filter((x) => x.link);

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative isolate overflow-hidden">
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_50%_100%,black,transparent_70%)]" />
      <div
        className="pointer-events-none absolute bottom-[-30%] left-1/2 -z-10 h-[520px] w-[820px] -translate-x-1/2 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, var(--glow), transparent 65%)" }}
        aria-hidden
      />
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 md:py-32">
        <p className="section-eyebrow t-eyebrow mb-5 flex items-center gap-3" data-reveal>Contact</p>
        <h2 id="contact-title" className="t-h2 text-balance !text-[clamp(3rem,2rem+6vw,7.5rem)]" data-reveal-lines>
          {["Have an interesting", "problem worth solving?"].map((l, i) => (
            <span key={i} className="line" style={{ ["--i" as string]: i }}>
              <span>{l}</span>
            </span>
          ))}
        </h2>
        <p className="t-lead mt-8 max-w-2xl" data-reveal>
          Whether you&apos;re building intelligent platforms, scaling complex systems or untangling hard engineering
          problems, I&apos;d love to hear about it.
        </p>

        {email && (
          <div className="mt-10 flex flex-wrap items-center gap-3" data-reveal>
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5"
            >
              <Mail className="h-4 w-4" aria-hidden />
              {email}
            </a>
            <CopyEmail email={email} />
          </div>
        )}

        {items.length > 0 && (
          <ul className="mt-12 grid max-w-3xl gap-3 sm:grid-cols-3" data-reveal>
            {items.map(({ link, Icon, sub }) => (
              <li key={link!.id}>
                <a
                  href={link!.id === "resume" ? asset(link!.href!) : link!.href!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group panel flex items-center gap-3 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-line-strong"
                >
                  <Icon className="h-5 w-5 text-accent" aria-hidden />
                  <span className="flex-1">
                    <span className="block text-sm font-medium">{link!.label}</span>
                    <span className="block font-mono text-[11px] text-subtle">{sub}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-12 font-mono text-xs text-subtle" data-reveal>
          Based in {site.locationLong}
        </p>
      </div>
    </section>
  );
}
