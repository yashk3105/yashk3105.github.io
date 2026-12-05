"use client";

import { useEffect, useRef } from "react";
import { FileText } from "lucide-react";
import { getLink, site } from "@/data/site";
import { roles } from "@/content/profile";
import { asset, formatDuration, monthsSince } from "@/lib/utils";
import { SocialLinks } from "@/components/layout/SocialLinks";
import { useClientValue } from "@/hooks/useClientValue";

/**
 * Profile panel beside "About": portrait, the essentials as a quiet spec list, and contact links.
 * A light tilt and glare follow the cursor; in the Matrix look the photo is graded green and
 * returns to full colour on hover.
 */
export function ProfilePanel() {
  const ref = useRef<HTMLDivElement>(null);
  const years = useClientValue(() => `${Math.floor(monthsSince(site.careerStart) / 12)}+ years`, "5+ years");
  const tenure = useClientValue(() => formatDuration(monthsSince(site.currentRoleStart)), "3+ yrs");
  const resume = getLink("resume");
  const previous = roles.find((r) => r.id === "previous");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--ry", `${((x - 0.5) * 7).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${((0.5 - y) * 7).toFixed(2)}deg`);
      el.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
    };
    const onLeave = () => {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const rows: Array<[string, React.ReactNode]> = [
    ["Now", <>{site.organization} · {tenure}</>],
    ["Domains", site.domains.join(" | ")],
    ["Experience", years],
    ...(previous
      ? ([
          [
            "Before",
            <>
              {previous.company}
              <span className="block text-[12px] font-normal text-muted">
                {previous.functionalTitle}, {previous.start?.slice(0, 4)}–{previous.end?.slice(0, 4) ?? "now"}
              </span>
            </>,
          ],
        ] as Array<[string, React.ReactNode]>)
      : []),
    ["Based in", site.location],
  ];

  return (
    <div className="profile-stage mx-auto w-full max-w-[380px]">
      <div ref={ref} className="profile-card group relative overflow-hidden rounded-[20px] border border-line bg-surface shadow-[var(--shadow)]">
        <div className="profile-photo relative aspect-[1/1.08] overflow-hidden">
          {site.headshot && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={asset(`${site.headshot}-640.webp`)}
              srcSet={`${asset(`${site.headshot}-320.webp`)} 320w, ${asset(`${site.headshot}-640.webp`)} 640w`}
              sizes="380px"
              alt={`Portrait of ${site.name}`}
              width={640}
              height={768}
              loading="lazy"
              draggable={false}
              className="h-full w-full object-cover object-[50%_18%] transition-transform duration-700 ease-[var(--ease-spring)] group-hover:scale-[1.03]"
            />
          )}
          <span aria-hidden className="profile-tint" />
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[var(--surface)] via-[color-mix(in_oklab,var(--surface)_70%,transparent)] to-transparent" />
          <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-black/55 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-[#34d399]" aria-hidden />
            {site.organization} · {site.location}
          </span>
          <div className="absolute inset-x-5 bottom-4">
            <p className="font-display text-[1.65rem] font-bold leading-tight tracking-tight text-fg">{site.name}</p>
            <p className="mt-1 text-[13px] font-medium leading-snug text-muted">{site.title}</p>
          </div>
        </div>

        <dl className="px-5 pt-1">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-4 border-b border-line py-3 last:border-b-0">
              <dt className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.14em] text-subtle">{label}</dt>
              <dd className="text-right text-[13.5px] font-medium leading-snug text-fg">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-4">
          {resume?.href ? (
            <a
              href={asset(resume.href)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-fg px-4 py-2 text-xs font-semibold text-bg transition-transform hover:-translate-y-0.5"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden />
              Résumé
            </a>
          ) : (
            <span />
          )}
          <SocialLinks ids={["linkedin", "email"]} size="sm" />
        </div>

        <span aria-hidden className="profile-glare" />
      </div>
    </div>
  );
}
