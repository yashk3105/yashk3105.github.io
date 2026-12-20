import type { Metadata } from "next";
import { ResumeDoc } from "@/components/ResumeDoc";

export const metadata: Metadata = { title: "Resume", alternates: { canonical: "/resume/" }, robots: { index: false } };
export default function ResumePage() {
  return <main className="min-h-dvh bg-white"><h1 className="sr-only">Resume</h1><div className="mx-auto max-w-[816px]"><ResumeDoc /></div></main>;
}
