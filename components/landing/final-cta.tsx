"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <motion.div
        className="relative rounded-2xl overflow-hidden p-16 text-center flex flex-col items-center gap-6 bg-card border border-border"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Ambient gradient */}
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse at 50% -10%, rgba(139,92,246,0.12) 0%, transparent 60%)",
          }}
        />
        {/* Grid overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.02]"
          aria-hidden="true"
          style={{
            backgroundImage:
              "linear-gradient(var(--foreground) 1px, transparent 1px), linear-gradient(90deg, var(--foreground) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <span className="relative inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3.5 py-1 text-xs font-medium tracking-widest uppercase text-muted-foreground">
          Get started free
        </span>
        <h2 className="relative text-3xl sm:text-5xl font-bold tracking-tighter text-foreground max-w-xl">
          Turn your social content into something lasting.
        </h2>
        <p className="relative max-w-md text-sm leading-relaxed text-muted-foreground">
          Free plan includes 4 transformations per month. No credit card required.
          Upgrade any time as your audience grows.
        </p>
        <div className="relative flex flex-col sm:flex-row items-center gap-3">
          <Link
            href="/register"
            className="flex items-center gap-2 rounded-full px-8 py-3 text-sm font-semibold bg-primary text-primary-foreground transition-all duration-200 hover:opacity-90 active:scale-[0.985] shadow-lg shadow-primary/30"
          >
            Create free account <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/login"
            className="flex items-center gap-2 rounded-full border px-8 py-3 text-sm font-semibold text-muted-foreground border-border hover:border-strong-border hover:text-foreground transition-all duration-200"
          >
            Sign in
          </Link>
        </div>
        <p className="relative text-xs text-muted-foreground">
          GDPR ready · No long-term contracts · Cancel any time
        </p>
      </motion.div>
    </section>
  );
}
