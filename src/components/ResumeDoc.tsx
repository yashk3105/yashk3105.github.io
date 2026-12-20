import { domains, education, beyond, profile, projects, roles, skills } from "@/data/portfolio";

const H = ({ children }: { children: React.ReactNode }) => <h2 className="mt-[13px] border-b border-[#c9ced6] pb-[2px] text-[12.5px] font-semibold tracking-normal text-[#0f172a]">{children}</h2>;

/** The résumé as a page. `npm run resume` prints it to public/resume, so the PDF always matches the site. */
export function ResumeDoc() {
  const own = projects.filter((p) => p.timeframe !== profile.company);
  return (
    <div className="bg-white px-[46px] py-[38px] font-sans text-[11px] leading-[1.42] text-[#26303f]" style={{ colorScheme: "light" }}>
      <p className="text-[23px] font-semibold tracking-[-0.02em] text-[#0f172a]">{profile.name}</p>
      <p className="text-[12.5px] text-[#0f172a]">{profile.title}</p>
      <p className="mt-[3px]">{profile.location} | <a href={`mailto:${profile.email}`}>{profile.email}</a> | <a href={profile.linkedin}>{profile.linkedin.replace("https://www.", "")}</a> | <a href={profile.github}>{profile.github.replace("https://", "")}</a> | <a href={profile.siteUrl}>{profile.siteUrl.replace("https://", "")}</a></p>
      <H>Summary</H><p className="mt-[5px]">{profile.subheadline}</p>
      <H>Experience</H>
      {roles.map((r) => (
        <div key={r.id} className="mt-[7px]">
          <div className="flex justify-between gap-4 text-[#0f172a]"><p><strong className="font-semibold">{r.company}</strong>, {r.title}</p><p className="shrink-0">{r.period}</p></div>
          <ul className="mt-[3px] list-disc pl-[15px]">{r.outcomes.map((o) => <li key={o.title} className="mt-[2px]"><strong className="font-semibold text-[#0f172a]">{o.title}:</strong> {o.action} {o.result}</li>)}</ul>
        </div>
      ))}
      <H>Selected projects</H>
      {own.map((p) => <div key={p.id} className="mt-[6px]"><p className="font-semibold text-[#0f172a]">{p.title}</p><ul className="mt-[2px] list-disc pl-[15px]"><li>{p.outcome}</li>{p.summary.impact.slice(1).map((i) => <li key={i} className="mt-[2px]">{i}</li>)}</ul></div>)}
      <H>Skills</H>
      <ul className="mt-[5px]">{domains.map((d) => <li key={d.id} className="mt-[2px]"><strong className="font-semibold text-[#0f172a]">{d.label}:</strong> {skills.filter((s) => s.domain === d.id).map((s) => s.name).join(", ")}</li>)}</ul>
      <H>Education</H>
      {education.map((e) => <div key={e.id} className="mt-[4px] flex justify-between gap-4"><p><strong className="font-semibold text-[#0f172a]">{e.degree}</strong>{e.detail && ` (${e.detail})`}, {e.school}</p><p className="shrink-0">{e.date}</p></div>)}
      <H>Beyond work</H><p className="mt-[5px]">{beyond.map((b) => `${b.title}, ${b.detail}`).join(" | ")}</p>
    </div>
  );
}
