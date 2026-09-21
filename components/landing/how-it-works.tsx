"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Link2, Sparkles, Send } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

const steps = [
  {
    number: "01",
    icon: Link2,
    title: "Connect your accounts",
    description:
      "Link your X, Instagram, and Twitter accounts. Sonara continuously ingests your content in the background.",
    detail: "accounts: 3 · last sync: 2m ago",
    accent: false,
  },
  {
    number: "02",
    icon: Sparkles,
    title: "AI creates your content",
    description:
      "Our AI analyses your tone, style, and topics. It transforms short-form social posts into long-form articles, podcast scripts, and newsletter editions.",
    detail: "processing · voice-match: 97%",
    accent: true,
  },
  {
    number: "03",
    icon: Send,
    title: "Review & publish",
    description:
      "Fine-tune the output in a rich editor, then publish directly or export. One source thread becomes three content formats.",
    detail: "formats: 3 · ready: 1",
    accent: false,
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay: i * 0.15,
      ease: EASE,
    },
  }),
};

export function HowItWorks() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-24">
      <motion.div
        className="flex flex-col items-center gap-4 text-center mb-16"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium tracking-widest uppercase text-muted-foreground">
          How it works
        </span>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tighter text-foreground max-w-lg">
          From social noise to polished content
        </h2>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          Three steps. No manual editing. Your content, amplified.
        </p>
      </motion.div>

      <div className="flex flex-col md:flex-row items-stretch gap-0">
        {steps.map((step, i) => {
          const Icon = step.icon;
          return (
            <motion.div
              key={step.number}
              className={`flex-1 rounded-xl p-6 bg-card border transition-colors duration-200 ${
                step.accent
                  ? "border-2 border-primary/30"
                  : "border-border hover:border-primary/20"
              }`}
              style={
                step.accent
                  ? {
                      boxShadow:
                        "0 0 0 1px rgba(139,92,246,0.05), 0 8px 24px rgba(139,92,246,0.06)",
                    }
                  : undefined
              }
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              custom={i}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`h-8 w-8 rounded-lg flex items-center justify-center ${
                      step.accent
                        ? "bg-primary/15"
                        : "bg-accent text-primary"
                    }`}
                  >
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <span className="font-mono text-xs tracking-widest uppercase text-muted-foreground">
                    {step.number}
                  </span>
                </div>
              </div>
              <div className="border-t border-border mb-4" />
              <p className="font-semibold text-sm text-foreground mb-2">
                {step.title}
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground mb-4">
                {step.description}
              </p>
              <div className="rounded-lg px-3 py-2 font-mono text-[10px] text-muted-foreground bg-background/70 border border-border/60">
                {step.detail}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
