import { Suspense } from "react";

import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { GitHubActivity } from "@/components/sections/GitHubActivity";
import { GitHubActivityFeed } from "@/components/sections/GitHubActivityFeed";
import { Credentials } from "@/components/sections/Credentials";
import { Contact } from "@/components/sections/Contact";

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <ExperienceSection />
      <Projects />
      <Skills />
      <Suspense fallback={<GitHubActivity repositories={undefined} />}>
        <GitHubActivityFeed />
      </Suspense>
      <Credentials />
      <Contact />
    </>
  );
}
