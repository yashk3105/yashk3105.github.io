"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useClientValue } from "@/hooks/useClientValue";
import { Command, Menu, X } from "lucide-react";
import { nav, site } from "@/data/site";
import { useActiveSection } from "@/hooks/useActiveSection";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { PillToggle } from "@/components/matrix/PillToggle";
import { cn } from "@/lib/utils";

const ids = nav.map((n) => n.id);

export function openPalette() {
  window.dispatchEvent(new CustomEvent("open-palette"));
}

export function Navbar() {
  const active = useActiveSection(ids);
  const pathname = usePathname();
  const onHome = pathname === "/" || pathname === "";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const mac = useClientValue(() => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent), true);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5"
    >
      <nav
        aria-label="Primary"
        className={cn(
          "mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 rounded-full px-3 pl-4 transition-all duration-500",
          scrolled || open ? "glass shadow-[0_10px_40px_-20px_rgba(0,0,0,0.6)]" : "border border-transparent",
        )}
      >
        <Link href="/" className="group flex items-center gap-2.5">
          <span aria-hidden className="grid h-8 w-8 place-items-center rounded-lg bg-fg font-display text-[12px] font-extrabold tracking-tight text-bg">
            {site.initials}
          </span>
          <span className="sr-only font-display text-[15px] font-bold tracking-tight sm:not-sr-only">{site.name}</span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {nav.map((n) => {
            const isActive = onHome && active === n.id;
            return (
              <li key={n.id}>
                <Link
                  href={`/#${n.id}`}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "relative rounded-full px-3.5 py-1.5 text-sm transition-colors duration-300",
                    isActive ? "bg-fg font-medium text-bg" : "text-muted hover:text-fg",
                  )}
                >
                  {n.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openPalette}
            className="hidden items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-subtle transition-colors hover:text-fg md:inline-flex"
            aria-keyshortcuts={mac ? "Meta+K" : "Control+K"}
          >
            <Command className="h-3.5 w-3.5" aria-hidden />
            <span>Search</span>
            <span className="sr-only"> sections, projects and links</span>
            <kbd aria-hidden className="rounded border border-line px-1 font-mono text-[10px]">{mac ? "⌘K" : "Ctrl K"}</kbd>
          </button>
          <PillToggle />
          <ThemeSwitcher className="hidden sm:inline-flex" />
          <Link
            href="/#contact"
            className="hidden rounded-full bg-fg px-4 py-1.5 text-sm font-medium text-bg transition-opacity hover:opacity-90 sm:inline-flex"
          >
            Contact
          </Link>
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-4 w-4" aria-hidden /> : <Menu className="h-4 w-4" aria-hidden />}
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="glass mx-auto mt-2 max-h-[calc(100dvh-6rem)] max-w-7xl overflow-y-auto rounded-3xl px-5 pb-8 pt-4 lg:hidden">
          <ul className="space-y-1">
            {nav.map((n) => (
              <li key={n.id}>
                <Link
                  href={`/#${n.id}`}
                  onClick={() => setOpen(false)}
                  className="condensed flex items-center justify-between rounded-xl px-3 py-2.5 text-4xl uppercase hover:bg-surface-2"
                >
                  {n.label}
                  <span className="font-mono text-xs text-subtle">#{n.id}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex items-center justify-between">
            <ThemeSwitcher />
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openPalette();
              }}
              className="rounded-full border border-line px-4 py-2 text-sm"
            >
              Quick search
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
