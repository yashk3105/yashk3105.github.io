"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CornerDownLeft, Sparkles } from "lucide-react";
import { ask, buildKnowledgeBase, type KbEntry } from "@/lib/assistant";
import { SHOW_PENDING } from "@/lib/visibility";

const suggestions = [
  "What technologies does Yash use?",
  "What is his AI engineering experience?",
  "What enterprise problems has he solved?",
  "Which projects demonstrate backend architecture?",
  "What leadership experience does he have?",
  "How does he handle sensitive healthcare data with AI?",
];

interface Turn {
  q: string;
  entry: KbEntry | null;
}

export function AskAboutYash({ showPending = SHOW_PENDING }: { showPending?: boolean }) {
  const kb = useMemo(() => buildKnowledgeBase(showPending), [showPending]);
  const [q, setQ] = useState("");
  const [turn, setTurn] = useState<Turn | null>(null);

  const submit = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setTurn({ q: t, entry: ask(t, kb).entry });
    setQ("");
  };

  return (
    <div className="panel overflow-hidden">
      <div className="flex items-center gap-2 border-b border-line px-5 py-3">
        <Sparkles className="h-4 w-4 text-accent" aria-hidden />
        <p className="text-sm font-medium">Ask about Yash</p>
        <span className="ml-auto font-mono text-[10px] uppercase tracking-wider text-subtle">
          Answers only from this site · runs offline
        </span>
      </div>
      <div className="p-5">
        <ul className="flex flex-wrap gap-2" aria-label="Suggested questions">
          {suggestions.map((s) => (
            <li key={s}>
              <button
                type="button"
                onClick={() => submit(s)}
                className="rounded-full border border-line bg-surface-2 px-3 py-1.5 text-left text-xs text-muted transition-colors hover:border-line-strong hover:text-fg"
              >
                {s}
              </button>
            </li>
          ))}
        </ul>

        <div aria-live="polite" className="min-h-[7rem]">
          {turn && (
            <div className="mt-5 space-y-3" style={{ animation: "fadeUp .4s var(--ease-spring) both" }}>
              <p className="font-mono text-xs text-subtle">› {turn.q}</p>
              {turn.entry ? (
                <div className="rounded-xl border border-line bg-surface-2/60 p-4">
                  <p className="text-[15px] leading-relaxed">{turn.entry.answer}</p>
                  {turn.entry.links.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-3">
                      {turn.entry.links.map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} className="inline-flex items-center gap-1 text-sm text-accent underline-offset-4 hover:underline">
                            {l.label}
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-line p-4 text-sm text-muted">
                  I can only answer from what&apos;s published on this site, and I don&apos;t have an answer for that one.
                  Try a suggested question, or{" "}
                  <Link href="/#contact" className="text-accent underline-offset-4 hover:underline">
                    get in touch
                  </Link>
                  .
                </div>
              )}
            </div>
          )}
        </div>

        <form
          className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-bg px-3 focus-within:border-accent"
          onSubmit={(e) => {
            e.preventDefault();
            submit(q);
          }}
        >
          <label htmlFor="ask-input" className="sr-only">
            Ask a question about Yash
          </label>
          <input
            id="ask-input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            maxLength={300}
            placeholder="e.g. Does he use Python?"
            className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-subtle"
            autoComplete="off"
          />
          <button type="submit" className="grid h-8 w-8 place-items-center rounded-lg bg-fg text-bg" aria-label="Ask">
            <CornerDownLeft className="h-4 w-4" aria-hidden />
          </button>
        </form>
      </div>
    </div>
  );
}
