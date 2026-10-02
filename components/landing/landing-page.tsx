"use client";

import { Nav } from "./nav";
import { Hero } from "./hero";
import { FeaturesBento } from "./features-bento";
import { TransformStory } from "./transform-story";
import { OutputDemos } from "./output-demo";
import { FinalCta } from "./final-cta";
import { Footer } from "./footer";

export function LandingPage() {
  return (
    <div className="landing-shell min-h-screen">
      <Nav />
      <main className="flex flex-col gap-20 sm:gap-28 lg:gap-32">
        <Hero />
        <FeaturesBento />
        <TransformStory />
        <OutputDemos />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
