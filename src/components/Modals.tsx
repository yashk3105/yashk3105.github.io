"use client";
import { Check, Copy, Download } from "lucide-react";
import { useState } from "react";
import { brief, profile } from "@/data/portfolio";
import { asset } from "@/lib/site";
import { Dialog } from "./Dialog";
import { BriefPhoto } from "./Portrait";
import { useApp } from "./Provider";
import { ResumeDoc } from "./ResumeDoc";

const text = [`${profile.name}, ${profile.title} (${profile.location})`, brief.who, "Strengths:", ...brief.strengths.map((s) => `- ${s}`), "Proof:", ...brief.proof.map((s) => `- ${s}`), `Focus: ${brief.focus}`, `${profile.email} | ${profile.linkedin} | ${profile.siteUrl}`].join("\n");

export function Modals() {
  const { overlay, setOverlay, copyEmail, toast } = useApp(), [copied, setCopied] = useState(false);
  const [seen, setSeen] = useState(false); // the resume is added to the page the first time it is opened
  if (overlay === "resume" && !seen) setSeen(true);
  const shut = (which: string) => () => { if (overlay === which) setOverlay(null); };
  return (
    <>
      <Dialog open={overlay === "brief"} onClose={shut("brief")} label="30-second executive brief">
        <div className="p-6 sm:p-9">
          <div className="flex items-center gap-4 pr-14"><BriefPhoto /><h2 className="text-2xl">{profile.name} in 30 seconds</h2></div>
          <p className="mt-5 leading-relaxed">{brief.who}</p>
          <h3 className="mt-7 text-base">What I do best</h3>
          <ul className="mt-2 divide-y divide-line border-y border-line">{brief.strengths.map((s) => <li key={s} className="py-3 text-[15px] leading-relaxed">{s}</li>)}</ul>
          <h3 className="mt-7 text-base">Proof</h3>
          <ul className="mt-2 grid gap-2">{brief.proof.map((s) => <li key={s} className="flex gap-3 text-[15px] leading-relaxed text-ink"><Check className="mt-1 size-4 shrink-0 text-accent" aria-hidden />{s}</li>)}</ul>
          <h3 className="mt-7 text-base">Focus</h3><p className="mt-1.5 text-[15px] leading-relaxed">{brief.focus}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => void copyEmail()} className="btn-main"><Copy className="size-4" aria-hidden />Copy email</button>
            <button type="button" className="btn" onClick={async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2200); } catch { toast("Your browser blocked copying"); } }}>{copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}<span aria-live="polite">{copied ? "Copied" : "Copy brief"}</span></button>
            <a href={asset(profile.resumePdf)} download className="btn"><Download className="size-4" aria-hidden />Resume</a>
          </div>
        </div>
      </Dialog>
      <Dialog open={overlay === "resume"} onClose={shut("resume")} label="Resume" wide>
        <div className="p-4 sm:p-6">
          <div className="mb-5 flex min-h-11 items-center gap-4 pr-16"><h2 className="text-xl">Resume</h2><a href={asset(profile.resumePdf)} download className="btn-main ml-auto"><Download className="size-4" aria-hidden />Download PDF</a></div>
          <div tabIndex={0} role="region" aria-label="Resume preview" className="overflow-x-auto rounded-lg"><div className="min-w-[640px]">{seen && <ResumeDoc />}</div></div>
        </div>
      </Dialog>
    </>
  );
}
