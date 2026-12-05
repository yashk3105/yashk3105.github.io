import { Section } from "@/components/ui/Section";
import { SkillExplorer } from "./SkillExplorer";

export function Skills() {
  return (
    <Section
      id="skills"
      eyebrow="Capability explorer"
      title={["My stack, as a", "system of elements"]}
      lead="Every tool, grouped by how it works together. Pick one to see what it does, how I use it and where it shows up in my work. No self-rated percentages."
    >
      <div data-reveal>
        <SkillExplorer />
      </div>
    </Section>
  );
}
