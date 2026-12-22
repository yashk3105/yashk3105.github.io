import { Contact } from "@/components/Contact";
import { Depth } from "@/components/Depth";
import { Hero } from "@/components/Hero";
import { Impact, LensBar } from "@/components/Impact";
import { Modals } from "@/components/Modals";
import { Nav } from "@/components/Nav";
import { Palette } from "@/components/Palette";
import { Projects } from "@/components/Projects";
import { Provider } from "@/components/Provider";
import { Skills } from "@/components/Skills";
import { Timeline } from "@/components/Timeline";
import { Drawer, Work } from "@/components/Work";

export default function Home() {
  return (
    <Provider>
      <a href="#main" className="btn-main fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
      <Nav />
      <Depth />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <LensBar />
        <Impact />
        <Work />
        <Projects />
        <Timeline />
        <Skills />
      </main>
      <Contact />
      <Drawer />
      <Modals />
      <Palette />
    </Provider>
  );
}
