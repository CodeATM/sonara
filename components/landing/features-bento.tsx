"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FileText, Globe, List, Mail, Mic } from "lucide-react";
import { XLogo, LinkedInLogo, SubstackLogo } from "./source-icons";

const EASE = [0.22, 1, 0.36, 1] as const;

const SOURCES = [
  { label: "X", icon: XLogo },
  { label: "Substack", icon: SubstackLogo },
  { label: "LinkedIn", icon: LinkedInLogo },
  { label: "Web", icon: Globe },
] as const;

const FORMATS = [
  { label: "Articles", icon: FileText },
  { label: "Threads", icon: List },
  { label: "Newsletters", icon: Mail },
  { label: "Podcasts", icon: Mic },
] as const;

export function FeaturesBento() {
  const reduce = !!useReducedMotion();

  return (
    <section id="product" className="relative scroll-mt-28 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl border border-border bg-card/50 px-5 py-16 sm:px-10 sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
            One workspace
          </p>
          <h2 className="mt-4 text-balance text-[34px] font-semibold leading-[1.08] tracking-tighter text-foreground sm:text-5xl">
            Capture anywhere.
            <span className="mt-1 block font-semibold text-muted-foreground">
              Create in any shape.
            </span>
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <BentoCard className="lg:col-span-4" delay={0.05}>
            <p className="text-[13px] font-semibold text-foreground">Bring the scattered web in</p>
            <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted-foreground">
              Save from X, Substack, LinkedIn, the open web, or a note you typed at 1am. Sonara
              keeps the source — and the context around it.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {SOURCES.map((s) => (
                <span
                  key={s.label}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-[12px] font-medium text-foreground"
                >
                  <s.icon className="h-3.5 w-3.5" />
                  {s.label}
                </span>
              ))}
            </div>
          </BentoCard>

          <BentoCard className="lg:col-span-2" delay={0.12}>
            <p className="text-[13px] font-semibold text-foreground">Collections, not tabs</p>
            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
              Related pieces gather into one living set so nothing arrives alone.
            </p>
              <div className="mt-6 h-24 rounded-xl border border-border bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
          </BentoCard>

          <BentoCard className="lg:col-span-3" delay={0.08}>
            <p className="text-[13px] font-semibold text-foreground">Same idea. Four formats.</p>
            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
              Article, thread, newsletter, or podcast — pick the shape that deserves the idea today.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              {FORMATS.map((f) => (
                <span
                  key={f.label}
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-background/70 px-3 py-2 text-[12px] font-medium text-foreground"
                >
                  <f.icon className="h-3.5 w-3.5 text-primary" />
                  {f.label}
                </span>
              ))}
            </div>
          </BentoCard>

          <BentoCard className="lg:col-span-3" delay={0.16}>
            <p className="text-[13px] font-semibold text-foreground">In your voice</p>
            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
              Output reads like you wrote it, with every claim traceable to the sources you saved.
            </p>
            <p className="mt-6 text-[22px] font-medium leading-snug tracking-tight text-foreground/80">
              “Context is the new compute.”
            </p>
          </BentoCard>
        </div>
      </div>
    </section>
  );
}

function BentoCard({
  children,
  className,
  delay,
}: {
  children: ReactNode;
  className?: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: EASE }}
      className={`rounded-2xl border border-border bg-background/70 p-6 sm:p-7 ${className ?? ""}`}
    >
      {children}
    </motion.div>
  );
}
