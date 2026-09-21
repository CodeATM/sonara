"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { SourceCard, SourceBadge, type SourceType } from "./source-card";
import { BrandLogo } from "@/components/layout/brand-logo";

const EASE = [0.22, 1, 0.36, 1] as const;

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};

const FRAGMENTS: { type: SourceType; pos: string; drift: number; delay: number }[] = [
  { type: "x", pos: "left-[4%] top-[24%]", drift: 9, delay: 0.15 },
  { type: "substack", pos: "left-[41%] top-[4%]", drift: 11, delay: 0.3 },
  { type: "linkedin", pos: "right-[3%] top-[34%]", drift: 8, delay: 0.45 },
  { type: "web", pos: "left-[12%] bottom-[6%]", drift: 10, delay: 0.6 },
  { type: "note", pos: "right-[18%] bottom-[4%]", drift: 12, delay: 0.75 },
];

const TICKER: { type: SourceType; label: string }[] = [
  { type: "x", label: "@dvictor — agents don't replace process, they rearrange it" },
  { type: "substack", label: "Strange Loop Quarterly — Issue #48" },
  { type: "linkedin", label: "Why AI doesn't ship software · Casey N." },
  { type: "web", label: "How Anthropic designs skills · design.systems" },
  { type: "note", label: "your note — “the context thesis”" },
];

const CAPTURES: { id: number; type: SourceType; title: string; time: string }[] = [
  { id: 1, type: "x", title: "@dvictor — agents don't replace process, they rearrange it", time: "just now" },
  { id: 2, type: "web", title: "How Anthropic designs skills — design.systems", time: "just now" },
  { id: 3, type: "substack", title: "Strange Loop Quarterly #48 — A Retry Is Not a Strategy", time: "2 min" },
  { id: 4, type: "linkedin", title: "Why AI doesn't ship software — Casey N.", time: "4 min" },
  { id: 5, type: "note", title: "Your note — “the context thesis”", time: "9 min" },
  { id: 6, type: "x", title: "@halvarflake — you can't fix trust with a better model", time: "11 min" },
  { id: 7, type: "web", title: "Design tokens vs. design decisions — adactio.com", time: "14 min" },
  { id: 8, type: "substack", title: "Ben's Bites — the reader is the workflow", time: "18 min" },
];

function cycleFrom<T>(arr: T[], start: number, n: number): T[] {
  return Array.from({ length: n }, (_, k) => arr[(start + k) % arr.length]);
}

const ANCHORS: [number, number][] = [
  [4, 24],
  [41, 4],
  [75, 34],
  [12, 88],
  [56, 78],
];

/* Header badge: what Sonara is capturing *right now* */
function CaptureTicker({ reduce }: { reduce: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((v) => v + 1), 2800);
    return () => clearInterval(t);
  }, [reduce]);
  const item = TICKER[i % TICKER.length];

  return (
    <div className="relative z-10 mb-8 flex h-8 w-full max-w-[360px] items-center justify-center gap-2 rounded-full border border-border bg-card/70 px-4">
      {!reduce && (
        <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
        </span>
      )}
      {reduce && <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />}
      <span className="flex min-w-0 items-center gap-1 text-[11px] font-medium text-muted-foreground">
        <span className="shrink-0">Now capturing</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={i}
            initial={{ opacity: 0, y: reduce ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -6 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="flex min-w-0 items-center gap-1.5"
          >
            <SourceBadge type={item.type} size="sm" className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate font-semibold text-foreground">{item.label}</span>
          </motion.span>
        </AnimatePresence>
      </span>
    </div>
  );
}

/* Live capture inbox — new items push in from the top */
function CaptureStream({ reduce }: { reduce: boolean }) {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const rows = setInterval(() => setI((v) => v + 1), 3400);
    const ticks = setInterval(() => setN((v) => v + 1), 4200);
    return () => {
      clearInterval(rows);
      clearInterval(ticks);
    };
  }, [reduce]);

  const rows = cycleFrom(CAPTURES, i, 3);

  return (
    <div className="relative z-10 mx-auto mt-10 hidden w-full max-w-[560px] px-6 lg:block">
      <div className="mb-2.5 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          {!reduce && (
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
            </span>
          )}
          {reduce && <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />}
          Live capture
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
          <Sparkles className="h-3 w-3 text-primary" />
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={n}
              initial={{ opacity: 0, y: reduce ? 0 : 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -6 }}
              transition={{ duration: 0.2 }}
              className="tabular-nums"
            >
              {1248 + n} captured
            </motion.span>
          </AnimatePresence>
        </span>
      </div>

      <div className="relative flex flex-col gap-1.5">
        <AnimatePresence mode="popLayout" initial={false}>
          {rows.map((r, idx) => (
            <motion.div
              key={r.id}
              layout
              initial={{ opacity: 0, y: reduce ? 0 : -14, scale: reduce ? 1 : 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: reduce ? 0 : 14, scale: reduce ? 1 : 0.98 }}
              transition={{ duration: 0.35, ease: EASE }}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5",
                idx === 0
                  ? "border-primary/25 bg-primary/[0.05] shadow-[0_10px_30px_-18px_rgba(139,92,246,0.45)]"
                  : "border-border bg-card/80",
              )}
            >
              <SourceBadge type={r.type} size="sm" className="h-5 w-5 shrink-0 rounded-md" />
              <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-foreground">
                {r.title}
              </span>
              <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">{r.time}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* Gravity well: the Sonara tile the fragments orbit */
function Absorber({ reduce }: { reduce: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: reduce ? 1 : 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: reduce ? 0 : 1.05, ease: EASE }}
      className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
      aria-hidden="true"
    >
      <div className="relative grid h-[72px] w-[72px] place-items-center">
        {!reduce && <span className="son-ring absolute inset-0 rounded-2xl border border-primary/30" />}
        {!reduce && (
          <span className="son-ring absolute inset-0 rounded-2xl border border-primary/20" style={{ animationDelay: "1.3s" }} />
        )}
        {!reduce && (
          <span className="son-orb absolute -inset-[58px]">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <span
                key={deg}
                className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/50"
                style={{ transform: `translate(-50%, -50%) rotate(${deg}deg) translateY(-84px)` }}
              />
            ))}
          </span>
        )}
        <BrandLogo size={44} alt="" />
      </div>
    </motion.div>
  );
}

export function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const reduce = !!prefersReducedMotion;
  const ref = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yStage = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const scaleStage = useTransform(scrollYProgress, [0, 1], [1, 1.04]);
  const opacityStage = useTransform(scrollYProgress, [0, 0.6, 1], [1, 1, 0.45]);

  const fadeUp = {
    hidden: { opacity: 0, y: reduce ? 0 : 26 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0.35 : 0.75, ease: EASE },
    },
  };

  return (
    <section ref={ref} className="relative overflow-hidden pb-16 pt-32 sm:pt-36">
      {/* Ambient brand glow */}
      <div
        className="pointer-events-none absolute -top-32 left-1/2 h-[520px] w-[900px] -translate-x-1/2"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse at top, rgba(139,92,246,0.10) 0%, transparent 62%)",
        }}
      />

      {/* Copy */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-6 text-center"
      >
        <motion.div variants={fadeUp}>
          <CaptureTicker reduce={reduce} />
        </motion.div>

        <motion.h1
          variants={fadeUp}
          className="text-balance font-bold tracking-tighter text-foreground"
          style={{ fontSize: "clamp(42px, 7.5vw, 80px)", lineHeight: 1.02 }}
        >
          Everything you discover.
          <br />
          <span className="bg-gradient-to-r from-primary to-accent-foreground bg-clip-text text-transparent">
            Anything you can create.
          </span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          className="mt-6 max-w-xl text-balance text-base leading-relaxed text-muted-foreground sm:text-lg"
        >
          Bring ideas from X, Substack, LinkedIn, the web, or your own notes. Sonara turns them
          into articles, threads, newsletters, podcasts, and more.
        </motion.p>

        <motion.div variants={fadeUp} className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
          <Link
            href="/register"
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 hover:shadow-primary/35 hover:brightness-110 active:scale-[0.985]"
          >
            Start creating
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="#how-it-works"
            className="group inline-flex items-center gap-1.5 rounded-full border border-border px-7 py-3 text-sm font-medium text-foreground transition-colors duration-200 hover:border-strong-border hover:bg-card"
          >
            See how it works
            <ArrowDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5" />
          </Link>
        </motion.div>
      </motion.div>

      {/* ── The scattered web, gravitating toward Sonara ─────────────── */}
      <motion.div
        style={reduce ? undefined : { y: yStage, scale: scaleStage, opacity: opacityStage }}
        className="relative z-10 mx-auto mt-8 hidden h-[600px] w-full max-w-6xl px-6 lg:block"
        aria-label="Scattered content from X, Substack, LinkedIn, the web, and notes drifting toward Sonara"
      >
        {/* Constellation links + anchor dots */}
        {!reduce && (
          <svg
            className="pointer-events-none absolute inset-0 z-0 h-full w-full text-primary/15"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <g className="son-dash" stroke="currentColor" strokeWidth="0.45" strokeLinecap="round">
              {ANCHORS.map(([x, y]) => (
                <path
                  key={`${x}-${y}`}
                  d={`M ${x} ${y} L 50 52`}
                  strokeDasharray="1.5 3.5"
                />
              ))}
            </g>
            {ANCHORS.map(([x, y]) => (
              <circle key={`${x}-${y}-dot`} cx={x} cy={y} r="0.7" fill="currentColor" />
            ))}
          </svg>
        )}

        {FRAGMENTS.map((f, i) => (
          <motion.div
            key={f.type}
            className={`absolute ${f.pos}`}
            initial={{ opacity: 0, scale: reduce ? 1 : 0.94, y: reduce ? 0 : 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: reduce ? 0 : 0.7 + i * 0.12, ease: EASE }}
          >
            <motion.div
              animate={reduce ? {} : { y: [0, -7, 0] }}
              transition={{ duration: f.drift, repeat: Infinity, ease: "easeInOut" }}
            >
              <SourceCard type={f.type} className="w-[292px] shadow-lg shadow-primary/[0.04]" />
            </motion.div>
          </motion.div>
        ))}

        {/* Arrival pulses — content travelling in along the links */}
        {!reduce && (
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {[
              { className: "left-[24%] top-[12%]", delay: "0s" },
              { className: "right-[26%] top-[6%]", delay: "0.9s" },
              { className: "left-[30%] bottom-[6%]", delay: "1.6s" },
              { className: "right-[12%] bottom-[22%]", delay: "2.3s" },
              { className: "left-[50%] top-[46%]", delay: "2.9s" },
            ].map((p, k) => (
              <span
                key={k}
                className={`son-arrive absolute h-1.5 w-1.5 rounded-full bg-primary/60 ${p.className}`}
                style={{ animationDelay: p.delay }}
              />
            ))}
          </div>
        )}

        {/* Floating context chips */}
        {!reduce && (
          <>
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.5, ease: EASE }}
              className="absolute left-[2%] top-[48%] inline-flex items-center gap-1.5 rounded-full border border-border bg-card/85 px-2.5 py-1 text-[10px] font-medium text-muted-foreground"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              synced · 24 sources
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.75, ease: EASE }}
              className="absolute right-[4%] top-[62%] inline-flex items-center gap-1.5 rounded-full border border-border bg-card/85 px-2.5 py-1 text-[10px] font-medium text-muted-foreground"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              read later · 03:12
            </motion.span>
          </>
        )}

        <Absorber reduce={reduce} />
      </motion.div>

      {/* Live capture inbox */}
      <CaptureStream reduce={reduce} />

      {/* Mobile: the story becomes a vertical sequence of fragments */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
        className="relative z-10 mx-auto mt-10 flex max-w-md flex-col items-center gap-4 px-6 lg:hidden"
        aria-label="A scattered collection of content fragments from X, Substack, LinkedIn, the web, and your notes"
      >
        {FRAGMENTS.map((f) => (
          <SourceCard key={f.type} type={f.type} className="w-full" />
        ))}
        <p className="mt-2 text-sm text-muted-foreground">Your ideas are everywhere.</p>
      </motion.div>

      {/* Connector into the story */}
      <div className="mx-auto mt-10 flex w-full max-w-5xl justify-center md:mt-8">
        <div className="h-16 w-px bg-gradient-to-b from-transparent via-primary/35 to-transparent" aria-hidden="true" />
      </div>
    </section>
  );
}