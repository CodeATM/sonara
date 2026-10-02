"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { ArrowDown, ArrowRight, FileText, List, Mail, Mic } from "lucide-react";
import { SourceBadge, type SourceType } from "./source-card";
import { HeroStage } from "./hero-stage";
import { BrandIcon } from "@/components/layout/brand-icon";

const EASE = [0.22, 1, 0.36, 1] as const;

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.08 } },
};

const TICKER: { type: SourceType; label: string }[] = [
  { type: "x", label: "@dvictor — agents don't replace process" },
  { type: "substack", label: "Strange Loop Quarterly — Issue #48" },
  { type: "linkedin", label: "Why AI doesn't ship software · Casey N." },
  { type: "web", label: "How Anthropic designs skills · design.systems" },
  { type: "note", label: "your note — “the context thesis”" },
];

const RING: SourceType[] = ["x", "substack", "linkedin", "web", "note"];

function CaptureTicker({ reduce }: { reduce: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((v) => v + 1), 2800);
    return () => clearInterval(t);
  }, [reduce]);
  const item = TICKER[i % TICKER.length];

  return (
    <div className="relative z-10 mb-7 flex h-8 max-w-[min(100%,380px)] items-center justify-center gap-2 rounded-full border border-border bg-card/80 px-4 backdrop-blur-sm">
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

function OrbitRing({ reduce }: { reduce: boolean }) {
  const size = 220;
  const icon = 40;
  const radius = size / 2 - icon / 2;

  return (
    <div
      className="pointer-events-none absolute left-[2%] top-[12%] hidden lg:block xl:left-[6%]"
      aria-hidden="true"
      style={{ width: size, height: size }}
    >
      <div
        className="absolute left-1/2 top-1/2 rounded-full border border-dashed border-primary/25"
        style={{ width: radius * 2, height: radius * 2, transform: "translate(-50%, -50%)" }}
      />
      <div className={reduce ? "absolute inset-0" : "son-orbit absolute inset-0"}>
        {RING.map((type, i) => {
          const angle = (i / RING.length) * 360;
          return (
            <div
              key={type}
              className="absolute left-1/2 top-1/2 h-0 w-0"
              style={{ transform: `rotate(${angle}deg) translateY(-${radius}px)` }}
            >
              <div
                className={
                  reduce
                    ? "absolute grid place-items-center rounded-full border border-border bg-card shadow-sm"
                    : "son-orbit-reverse absolute grid place-items-center rounded-full border border-border bg-card shadow-sm"
                }
                style={{
                  width: icon,
                  height: icon,
                  left: -icon / 2,
                  top: -icon / 2,
                }}
              >
                <SourceBadge type={type} size="sm" className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const OUTPUTS = [
  { icon: FileText, label: "Article", angle: -28 },
  { icon: List, label: "Thread", angle: 18 },
  { icon: Mail, label: "Newsletter", angle: 62 },
  { icon: Mic, label: "Podcast", angle: 108 },
] as const;

function OutputBurst({ reduce }: { reduce: boolean }) {
  const size = 236;
  const tile = 44;
  const radius = size / 2 - tile / 2 - 4;

  return (
    <div
      className="pointer-events-none absolute right-[1%] top-[10%] hidden lg:block xl:right-[5%]"
      aria-hidden="true"
      style={{ width: size, height: size }}
    >
      <svg className="absolute inset-0 text-primary/30" viewBox="0 0 236 236" fill="none">
        <circle
          cx="118"
          cy="118"
          r="86"
          stroke="currentColor"
          strokeDasharray="3.5 7"
          className={reduce ? undefined : "son-dash"}
        />
        <defs>
          <path
            id="son-create-path"
            d="M118 118 m-72 0 a72 72 0 1 1 144 0 a72 72 0 1 1 -144 0"
          />
        </defs>
        <text
          className="fill-muted-foreground"
          style={{ fontSize: 9, letterSpacing: "0.22em", fontWeight: 600 }}
        >
          <textPath href="#son-create-path">
            article · thread · newsletter · podcast · article · thread · newsletter · podcast ·
            {!reduce && (
              <animate attributeName="startOffset" from="0%" to="100%" dur="32s" repeatCount="indefinite" />
            )}
          </textPath>
        </text>
      </svg>

      <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
        <span className="relative grid h-14 w-14 place-items-center">
          {!reduce && <span className="son-ring absolute inset-0 rounded-2xl border border-primary/30" />}
          {!reduce && (
            <span
              className="son-ring absolute inset-0 rounded-2xl border border-primary/20"
              style={{ animationDelay: "1.2s" }}
            />
          )}
          <BrandIcon size={40} className="rounded-xl shadow-sm" />
        </span>
      </div>

      {OUTPUTS.map((item, i) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="absolute left-1/2 top-1/2 h-0 w-0"
            style={{ transform: `rotate(${item.angle}deg) translateY(-${radius}px)` }}
          >
            <div
              className="absolute"
              style={{
                left: -tile,
                top: -16,
                transform: `rotate(${-item.angle}deg)`,
              }}
            >
              <div
                className={
                  reduce
                    ? "flex items-center gap-1.5 rounded-full border border-border bg-card px-2 py-1 shadow-sm"
                    : "son-float flex items-center gap-1.5 rounded-full border border-border bg-card px-2 py-1 shadow-sm"
                }
                style={reduce ? undefined : { animationDelay: `${i * 0.45}s` }}
              >
                <span className="grid h-6 w-6 place-items-center rounded-full bg-primary/10 text-primary">
                  <Icon className="h-3 w-3" />
                </span>
                <span className="pr-1 text-[10px] font-semibold tracking-wide text-foreground">
                  {item.label}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const reduce = !!prefersReducedMotion;
  const ref = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yStage = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const opacityStage = useTransform(scrollYProgress, [0, 0.75, 1], [1, 1, 0.55]);

  const fadeUp = {
    hidden: { opacity: 0, y: reduce ? 0 : 22 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0.3 : 0.7, ease: EASE },
    },
  };

  return (
    <section ref={ref} className="relative overflow-hidden pt-28 sm:pt-32">
      <div className="pointer-events-none absolute inset-0 lp-gradient-bg" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-[560px] w-[980px] -translate-x-1/2"
        aria-hidden="true"
        style={{
          background: "radial-gradient(ellipse at top, rgba(13,116,206,0.16) 0%, transparent 62%)",
        }}
      />

      <OrbitRing reduce={reduce} />
      <OutputBurst reduce={reduce} />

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
          className="text-balance tracking-tighter"
          style={{ fontSize: "clamp(40px, 7vw, 76px)", lineHeight: 1.04 }}
        >
          <span className="block font-semibold text-muted-foreground">Everything you discover.</span>
          <span className="mt-1 block font-semibold tracking-tighter text-foreground">
            Anything you can create.
          </span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          className="mt-6 max-w-xl text-balance text-base leading-relaxed text-muted-foreground sm:text-lg"
        >
          Bring ideas from X, Substack, LinkedIn, the web, or your own notes. Sonara turns them
          into articles, threads, newsletters, and podcasts.
        </motion.p>

        <motion.div variants={fadeUp} className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
          <Link
            href="/register"
            className="group inline-flex items-center gap-2 rounded-lg bg-foreground px-7 py-3 text-sm font-semibold text-background transition-all duration-200 hover:opacity-90 active:scale-[0.985]"
          >
            Start creating
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="#how-it-works"
            className="group inline-flex items-center gap-1.5 rounded-lg border border-border bg-card/80 px-7 py-3 text-sm font-medium text-foreground transition-colors duration-200 hover:border-strong-border hover:bg-card"
          >
            See how it works
            <ArrowDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5" />
          </Link>
        </motion.div>

        <motion.p
          variants={fadeUp}
          className="mt-8 text-[12px] font-medium tracking-wide text-muted-foreground"
        >
          Works with X, Substack, LinkedIn, the web, and your notes
        </motion.p>
      </motion.div>

      <motion.div
        style={reduce ? undefined : { y: yStage, opacity: opacityStage }}
        className="relative z-10 mx-auto mt-16 px-4 sm:px-6 lg:mt-20"
      >
        <HeroStage reduce={reduce} />
      </motion.div>
    </section>
  );
}
