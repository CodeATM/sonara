"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function FinalCta() {
  return (
    <section id="create" className="relative scroll-mt-16 py-32 sm:py-44">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, rgba(139,92,246,0.08) 0%, transparent 55%)",
        }}
      />
      <motion.div
        className="relative mx-auto flex max-w-3xl flex-col items-center px-6 text-center"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
          Sonara
        </p>
        <h2
          className="mt-6 text-balance font-semibold tracking-tighter text-foreground"
          style={{ fontSize: "clamp(36px, 6vw, 64px)", lineHeight: 1.04 }}
        >
          You already have the ideas.
        </h2>
        <p className="font-serif text-[26px] italic leading-normal text-muted-foreground sm:text-[32px]">
          Now make something with them.
        </p>
        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
          <Link
            href="/register"
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 hover:shadow-primary/35 hover:brightness-110 active:scale-[0.985]"
          >
            Start creating
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="#how-it-works"
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-8 py-3.5 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:border-strong-border hover:text-foreground"
          >
            See how it works
          </Link>
        </div>
      </motion.div>
    </section>
  );
}