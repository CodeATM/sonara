"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { PipelineVisual } from "./pipeline-visual";

const EASE = [0.22, 1, 0.36, 1] as const;

const container = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.2 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: EASE },
  },
};

export function Hero() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      className="relative flex flex-col items-center justify-center text-center overflow-hidden"
      style={{ minHeight: "100vh", paddingTop: 80, paddingBottom: 48 }}
    >
      {/* Animated gradient background */}
      <div className="absolute inset-0 lp-gradient-bg pointer-events-none" aria-hidden="true" />

      {/* Ambient purple glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse at top, rgba(139,92,246,0.12) 0%, transparent 65%)",
        }}
      />

      {/* Grid texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.015] dark:opacity-[0.025]"
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(var(--foreground) 1px, transparent 1px), linear-gradient(90deg, var(--foreground) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <motion.div
        className="relative z-10 flex flex-col items-center gap-5 px-6 max-w-4xl mx-auto"
        style={{ marginTop: 48 }}
        variants={container}
        initial="hidden"
        animate={prefersReducedMotion ? "visible" : "visible"}
      >
        {/* Badge */}
        <motion.div
          variants={fadeUp}
          className="flex items-center gap-2 rounded-full border border-border bg-card/80 px-3.5 py-1.5 text-xs font-medium backdrop-blur-sm"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-60" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
          </span>
          <span className="text-muted-foreground tracking-wide">
            Now in public beta — built for creator teams
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          variants={fadeUp}
          className="font-bold tracking-tighter leading-[0.93] text-foreground"
          style={{ fontSize: "clamp(40px, 8vw, 88px)" }}
        >
          Your tweets, threads, and reels
          <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent-foreground">
            turned into articles, podcasts, and newsletters.
          </span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          variants={fadeUp}
          className="max-w-xl text-base sm:text-lg leading-relaxed text-muted-foreground"
        >
          Sonara pulls in your social content from X, Instagram, and Twitter, then
          uses AI to transform it into polished long-form output — articles,
          podcast scripts, and newsletters — in your voice.
        </motion.p>

        {/* CTAs */}
        <motion.div
          variants={fadeUp}
          className="flex flex-col sm:flex-row items-center gap-3 mt-1"
        >
          <Link
            href="/register"
            className="flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold bg-primary text-primary-foreground transition-all duration-200 hover:opacity-90 active:scale-[0.985] shadow-lg shadow-primary/30"
          >
            Get started free <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="#how-it-works"
            className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
          >
            See how it works <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </motion.div>
      </motion.div>

      {/* Pipeline visual — the animated centerpiece */}
      <div className="relative z-10 mt-12 w-full max-w-5xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: 0.8,
            delay: prefersReducedMotion ? 0 : 0.6,
            ease: EASE,
          }}
        >
          <PipelineVisual />
        </motion.div>
      </div>
    </section>
  );
}
