"use client";

import { Nav } from "./nav";
import { Hero } from "./hero";
import { SocialProof } from "./social-proof";
import { HowItWorks } from "./how-it-works";
import { FeatureGrid } from "./feature-grid";
import { OutputShowcase } from "./output-showcase";
import { Testimonials } from "./testimonials";
import { Pricing } from "./pricing";
import { FinalCta } from "./final-cta";
import { Footer } from "./footer";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main>
        <Hero />
        <SocialProof />
        <HowItWorks />
        <FeatureGrid />
        <OutputShowcase />
        <Testimonials />
        <Pricing />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
