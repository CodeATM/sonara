"use client";

import { motion } from "framer-motion";

const logos = [
  { name: "TechCrunch", initials: "TC" },
  { name: "The Verge", initials: "TV" },
  { name: "Wired", initials: "W" },
  { name: "Product Hunt", initials: "PH" },
  { name: "Hacker News", initials: "HN" },
  { name: "Indie Hackers", initials: "IH" },
  { name: "Substack", initials: "S" },
  { name: "Medium", initials: "M" },
];

export function SocialProof() {
  return (
    <motion.section
      className="py-16 overflow-hidden"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6 }}
    >
      <div className="text-center mb-8">
        <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">
          Trusted by creators featured in
        </p>
      </div>

      {/* Marquee */}
      <div className="relative">
        {/* Fade edges */}
        <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

        <div className="flex overflow-hidden">
          <div className="flex items-center gap-12 lp-marquee-track shrink-0">
            {[...logos, ...logos].map((logo, i) => (
              <div
                key={`${logo.name}-${i}`}
                className="flex items-center gap-2 shrink-0 opacity-40 hover:opacity-70 transition-opacity duration-200"
              >
                <div className="h-7 w-7 rounded-md bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground">
                  {logo.initials}
                </div>
                <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">
                  {logo.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
