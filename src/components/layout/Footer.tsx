import Link from "next/link";
import { site } from "@/data/site";
import { SocialLinks } from "./SocialLinks";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-sm font-semibold">{site.name}</p>
          <p className="mt-1 font-mono text-xs text-subtle">
            {site.titleLine} · {site.location}
          </p>
        </div>
        <SocialLinks size="sm" />
        <p className="font-mono text-[11px] text-subtle">
          Built with Next.js, TypeScript & Tailwind. Prefer the classic look? Take the blue pill (or type “neo”).{" "}
          <Link href="/#top" className="underline-offset-4 hover:text-fg hover:underline">
            Back to top
          </Link>
        </p>
      </div>
    </footer>
  );
}
