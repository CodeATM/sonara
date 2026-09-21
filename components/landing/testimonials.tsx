"use client";

import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

const testimonials = [
  {
    quote:
      "I was posting threads and reels every day but had no long-form content. Sonara turned three months of tweets into a published article and two podcast episodes. The voice matching is uncanny.",
    name: "Maya Chen",
    role: "Independent journalist",
    handle: "@mayachen",
  },
  {
    quote:
      "Our team runs a newsletter and social accounts. Sonara auto-generates the newsletter edition from our best-performing posts each week. We review, tweak, and send. Saved us 6 hours a week.",
    name: "Daniel Osei",
    role: "Head of Content, Meridian Media",
    handle: "@danielosei",
  },
  {
    quote:
      "The output quality surprised me. The article it generated from a Twitter thread actually read better than things I've written manually. The tone, the structure, the citations — all there.",
    name: "Sofia Russo",
    role: "Creator & podcast host",
    handle: "@sofiaruzzo",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: EASE },
  },
};

export function Testimonials() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <motion.div
        className="flex flex-col items-center gap-4 text-center mb-16"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium tracking-widest uppercase text-muted-foreground">
          From creators
        </span>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tighter text-foreground">
          Built for serious voices
        </h2>
      </motion.div>

      <motion.div
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
      >
        {testimonials.map((t) => (
          <motion.div
            key={t.name}
            variants={cardVariants}
            className="lp-feature-card rounded-xl p-5 flex flex-col gap-4 bg-card border border-border hover:border-primary/25"
          >
            <p className="text-sm leading-relaxed text-muted-foreground flex-1">
              &ldquo;{t.quote}&rdquo;
            </p>
            <div className="border-t border-border pt-4">
              <p className="text-sm font-semibold text-foreground">{t.name}</p>
              <p className="text-xs text-muted-foreground">
                {t.role}{" "}
                <span className="text-primary/70">{t.handle}</span>
              </p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
