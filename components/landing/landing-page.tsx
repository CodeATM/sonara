"use client";

import { Nav } from "./nav";
import { Hero } from "./hero";
import { TransformStory } from "./transform-story";
import { OutputDemos } from "./output-demo";
import { FinalCta } from "./final-cta";
import { Footer } from "./footer";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main>
        <Hero />
        <TransformStory />
        <OutputDemos />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}