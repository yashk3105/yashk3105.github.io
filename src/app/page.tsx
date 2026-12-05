import { Hero } from "@/components/hero/Hero";
import { Overview } from "@/components/identity/Overview";
import { About } from "@/components/about/About";
import { Skills } from "@/components/skills/Skills";
import { ExperienceTimeline } from "@/components/experience/Experience";
import { Projects } from "@/components/projects/Projects";
import { ArchitectureLab } from "@/components/architecture/ArchitectureLab";
import { Impact } from "@/components/impact/Impact";
import { Education } from "@/components/education/Education";
import { Beyond } from "@/components/beyond/Beyond";
import { AskAboutYash } from "@/components/assistant/AskAboutYash";
import { Contact } from "@/components/contact/Contact";
import { Section } from "@/components/ui/Section";
import { PreviewBanner } from "@/components/ui/PreviewBanner";

export default function Home() {
  return (
    <>
      <PreviewBanner />
      <Hero />
      <Overview />
      <Impact />
      <Skills />
      <Section
        id="experience"
        eyebrow="Career journey"
        title="Where I've built and led"
        lead="Scan the headlines, or expand a role for the context, focus areas and related case studies."
      >
        <ExperienceTimeline />
      </Section>
      <Projects />
      <Section
        id="architecture"
        eyebrow="Inside the architecture"
        title={["Break it on purpose.", "Watch it recover."]}
        lead="Choose a system, click any component, then run a failure scenario. You'll see where it breaks, how retries and fallbacks respond, what gets logged and when a person steps in. These are deterministic simulations with synthetic data, not any employer's systems."
      >
        <div data-reveal>
          <ArchitectureLab />
        </div>
      </Section>
      <About />
      <Education />
      <Beyond />
      <Section
        id="ask"
        eyebrow="Ask about Yash"
        title="Got a quick question?"
        lead="A small assistant that answers only from the content on this site. It uses no AI model and no tracking, and nothing leaves your browser."
      >
        <div data-reveal className="max-w-3xl">
          <AskAboutYash />
        </div>
      </Section>
      <Contact />
    </>
  );
}
