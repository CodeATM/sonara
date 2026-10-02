"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function FinalCta() {
  return (
    <section id="create" className="relative scroll-mt-28 px-4 sm:px-6">
      <motion.div
        className="relative mx-auto flex max-w-6xl flex-col items-center overflow-hidden rounded-3xl bg-foreground px-6 py-20 text-center text-background sm:px-10 sm:py-28"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse at 50% 0%, rgba(13,116,206,0.22) 0%, transparent 55%)",
          }}
        />
        <p className="relative text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
          Sonara
        </p>
        <h2
          className="relative mt-6 text-balance font-semibold tracking-tighter"
          style={{ fontSize: "clamp(36px, 6vw, 64px)", lineHeight: 1.04 }}
        >
          You already have the ideas.
        </h2>
        <p className="relative mt-3 max-w-xl text-[20px] leading-normal text-background/70 sm:text-[28px]">
          Now make something with them.
        </p>
        <div className="relative mt-10 flex flex-col items-center gap-3 sm:flex-row">
          <Link
            href="/register"
            className="group inline-flex items-center gap-2 rounded-lg bg-background px-8 py-3.5 text-sm font-semibold text-foreground transition-all duration-200 hover:opacity-90 active:scale-[0.985]"
          >
            Start creating
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="#how-it-works"
            className="inline-flex items-center gap-1.5 rounded-lg border border-background/15 bg-background/5 px-8 py-3.5 text-sm font-medium text-background/80 transition-colors duration-200 hover:bg-background/10 hover:text-background"
          >
            See how it works
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
