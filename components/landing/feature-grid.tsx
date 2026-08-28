"use client";

import { motion } from "framer-motion";
import {
  Layers,
  Mic2,
  FileText,
  Radio,
  Shield,
  Clock,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

const features = [
  {
    icon: Layers,
    title: "Multi-platform ingestion",
    description:
      "Connect X, Instagram, and Twitter. Sonara continuously pulls your content and ranks it by relevance.",
  },
  {
    icon: Mic2,
    title: "Tone & voice matching",
    description:
      "AI learns your writing style from existing content. Every output sounds unmistakably like you.",
  },
  {
    icon: FileText,
    title: "Article generation",
    description:
      "Turn threads and posts into long-form articles with proper structure, citations, and editorial polish.",
  },
  {
    icon: Radio,
    title: "Podcast script + audio",
    description:
      "Generate broadcast-quality podcast scripts from your social content, complete with host dialogue and segments.",
  },
  {
    icon: Shield,
    title: "Newsletter formatting",
    description:
      "Produce newsletter editions ready for Substack, Mailchimp, or any ESP. Formatted, styled, and scheduled.",
  },
  {
    icon: Clock,
    title: "Scheduling & export",
    description:
      "Queue content for publish or export as Markdown, HTML, or PDF. One source, three formats, zero manual work.",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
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

export function FeatureGrid() {
  return (
    <section id="product" className="mx-auto max-w-6xl px-6 py-24">
      <motion.div
        className="flex flex-col items-center gap-4 text-center mb-16"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium tracking-widest uppercase text-muted-foreground">
          Platform
        </span>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tighter text-foreground">
          Everything a creator needs
        </h2>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          Sonara handles the transformation layer so you can focus on creating.
        </p>
      </motion.div>

      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
      >
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={feature.title}
              variants={cardVariants}
              className="lp-feature-card rounded-xl p-5 flex flex-col gap-4 bg-card border border-border hover:border-primary/30"
              style={{ boxShadow: "none" }}
            >
              <div className="h-9 w-9 rounded-lg flex items-center justify-center bg-accent text-primary">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="font-semibold text-sm text-foreground mb-1.5">
                  {feature.title}
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}
