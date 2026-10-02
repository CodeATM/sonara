"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { Check, FileText, List, Mail, Mic } from "lucide-react";
import { cn } from "@/lib/utils";
import { SourceBadge, SourceSnip, type SourceType } from "./source-card";
import { CollectionCard } from "./collection-card";
import { BrandLogo } from "@/components/layout/brand-logo";

const EASE = [0.22, 1, 0.36, 1] as const;

const STEPS = [
  {
    copy: "Your ideas are scattered.",
    sub: "Everything worth reading lives in different rooms. X, Substack, LinkedIn, the web, your notes — each idea stranded in its own place.",
  },
  {
    copy: "Bring them together.",
    sub: "Save pieces to Sonara as you come across them. One source, one click — the fragments start to gather.",
  },
  {
    copy: "Give them context.",
    sub: "Sonara reads everything at once, so no idea arrives alone. A scattered feed becomes one living collection.",
  },
  {
    copy: "Choose what to create.",
    sub: "Same collection, same voice — but the shape is yours. Pick the format that deserves the idea today.",
  },
  {
    copy: "Make something worth sharing.",
    sub: "A finished piece, in your voice, traceable to every source behind it. And when you want another shape — it's already there.",
  },
] as const;

const FORMATS = [
  { id: "article", label: "Article", desc: "1,240 words · 8 min", icon: FileText },
  { id: "thread", label: "Thread", desc: "14 posts", icon: List },
  { id: "newsletter", label: "Newsletter", desc: "3 stories", icon: Mail },
  { id: "podcast", label: "Podcast", desc: "18 min", icon: Mic },
] as const;

type FormatId = (typeof FORMATS)[number]["id"];

/* ─── shared scenes ─────────────────────────────────────────────── */

const SCATTER_POS: { type: SourceType; pos: string }[] = [
  { type: "x", pos: "left-[0%] top-[6%]" },
  { type: "substack", pos: "right-[0%] top-[0%]" },
  { type: "linkedin", pos: "left-[26%] top-[48%]" },
  { type: "web", pos: "left-[0%] bottom-[2%]" },
  { type: "note", pos: "right-[0%] bottom-[0%]" },
];

function ScatteredScene() {
  return (
    <div className="relative h-full w-full">
      {SCATTER_POS.map((s, i) => (
        <motion.div
          key={s.type}
          className={`absolute ${s.pos}`}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15 + i * 0.1, ease: EASE }}
        >
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 8 + i * 1.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <SourceSnip type={s.type} />
          </motion.div>
        </motion.div>
      ))}
    </div>
  );
}

function GatherScene() {
  const snips: SourceType[] = ["x", "substack", "linkedin", "web", "note"];
  const offsets = [
    { x: -240, y: -150, rx: -8, fx: -96, fy: -92, fr: -4 },
    { x: 150, y: -190, rx: 9, fx: -16, fy: -118, fr: 3 },
    { x: 260, y: 40, rx: -12, fx: 72, fy: -20, fr: -5 },
    { x: -120, y: 180, rx: 7, fx: -104, fy: 36, fr: 5 },
    { x: 30, y: 210, rx: -5, fx: 44, fy: 92, fr: -6 },
  ];
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {snips.map((s, i) => (
        <motion.div
          key={s}
          className="absolute"
          initial={{ x: offsets[i].x, y: offsets[i].y, rotate: offsets[i].rx, opacity: 0 }}
          animate={{ x: offsets[i].fx, y: offsets[i].fy, rotate: offsets[i].fr, opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.12 * i, ease: EASE }}
        >
          <SourceSnip type={s} />
        </motion.div>
      ))}
      <motion.div
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.85, ease: EASE }}
        className="absolute z-10"
      >
        <span className="relative grid h-14 w-14 place-items-center">
          <span className="absolute inset-0 rounded-2xl border border-primary/25" aria-hidden="true" />
          <BrandLogo size={40} animated alt="" />
        </span>
      </motion.div>
    </div>
  );
}

function PickerScene() {
  const [selected, setSelected] = useState<FormatId>("article");
  return (
    <div className="w-full max-w-[400px] rounded-2xl border border-border bg-card p-6 shadow-[0_24px_60px_-28px_rgba(13,116,206,0.22)]">
      <div className="flex items-center gap-2">
        <SourceBadge type="note" size="sm" className="h-5 w-5" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Create from AI Agents · 24 sources
        </span>
      </div>
      <h3 className="mt-4 text-[19px] font-semibold tracking-tight text-foreground">
        What would you like to make?
      </h3>

      <div className="mt-5 grid grid-cols-2 gap-2.5">
        {FORMATS.map((f) => {
          const Icon = f.icon;
          const active = selected === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setSelected(f.id)}
              aria-pressed={active}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-all duration-200",
                active
                  ? "border-primary/50 bg-primary/[0.06] shadow-[0_8px_24px_-12px_rgba(13,116,206,0.35)]"
                  : "border-border hover:border-primary/25 hover:bg-muted/40",
              )}
            >
              <span
                className={cn(
                  "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors duration-200",
                  active ? "bg-primary text-primary-foreground" : "bg-accent text-primary",
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold leading-tight text-foreground">
                  {f.label}
                </span>
                <span className="block text-[11px] text-muted-foreground">{f.desc}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={selected}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="flex items-center gap-2 text-[12px] text-muted-foreground"
          >
            <Check className="h-3.5 w-3.5 text-primary" />
            <span className="font-medium text-foreground">
              {FORMATS.find((f) => f.id === selected)?.label}
            </span>
            from 24 sources · ready in ~40s
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

function OutputScene() {
  return (
    <div className="w-full max-w-[400px] rounded-2xl border border-border bg-card p-6 shadow-[0_24px_60px_-28px_rgba(13,116,206,0.22)]">
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        From your collection
      </p>
      <h3 className="mt-2.5 font-serif text-[24px] font-medium leading-snug tracking-tight text-foreground">
        AI Agents Need Context, Not Just Code
      </h3>
      <div className="mt-3 flex items-center gap-2 text-[11px] text-muted-foreground">
        <span className="grid h-5 w-5 place-items-center rounded-full bg-gradient-to-br from-[#404040] to-[#1a1a1a] text-[8px] font-bold text-white">
          MC
        </span>
        From AI Agents · 24 sources · 8 min read
      </div>
      <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
        The teams building on foundation models keep rediscovering the same edge: the ones that
        own their context — not their parameter count — are the ones pulling away.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
        {["Thread · 14 posts", "Newsletter · 3 stories", "Podcast · 18 min"].map((chip) => (
          <span
            key={chip}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-2.5 py-1 text-[10px] font-medium text-muted-foreground"
          >
            {chip}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─── sticky scroll experience (desktop) ────────────────────────── */

function StickyStory() {
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.5 });
  const [step, setStep] = useState(0);

  useMotionValueEvent(smooth, "change", (v) => {
    const next = Math.min(STEPS.length - 1, Math.max(0, Math.floor(v * STEPS.length)));
    setStep((prev) => (prev === next ? prev : next));
  });

  const scenes = [
    <ScatteredScene key="scattered" />,
    <GatherScene key="gather" />,
    <div key="collect" className="flex h-full w-full items-center justify-center">
      <CollectionCard />
    </div>,
    <div key="choose" className="flex h-full w-full items-center justify-center">
      <PickerScene />
    </div>,
    <div key="output" className="flex h-full w-full items-center justify-center">
      <OutputScene />
    </div>,
  ];

  return (
    <section
      id="how-it-works"
      ref={ref}
      className="relative scroll-mt-28"
      style={{ height: "480vh" }}
      aria-label="How Sonara turns scattered ideas into something real"
    >
      <div className="sticky top-0 flex h-screen items-center overflow-hidden px-4 py-6 sm:px-6 sm:py-8">
        <div className="relative mx-auto flex h-full w-full max-w-6xl items-center overflow-hidden rounded-3xl border border-border bg-card/70">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            background:
            "radial-gradient(ellipse at 80% 50%, rgba(13,116,206,0.10) 0%, transparent 55%)",
          }}
        />
        <div className="relative mx-auto grid w-full grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] items-center gap-8 px-8 lg:px-12">
          {/* Copy column */}
          <div className="relative">
            <div className="flex items-center gap-2.5">
              {STEPS.map((s, i) => (
                <span
                  key={s.copy}
                  className={cn(
                    "h-1 rounded-full transition-all duration-300",
                    i <= step ? "w-6 bg-primary" : "w-2.5 bg-border",
                  )}
                  aria-hidden="true"
                />
              ))}
              <span className="ml-2 font-mono text-[10px] tabular-nums tracking-widest text-muted-foreground">
                {String(step + 1).padStart(2, "0")} / 05
              </span>
            </div>

            <div className="mt-8 min-h-[210px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  <h2 className="max-w-sm text-[40px] font-semibold leading-[1.05] tracking-tighter text-foreground">
                    {STEPS[step].copy}
                  </h2>
                  <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-muted-foreground">
                    {STEPS[step].sub}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Stage */}
          <div className="relative h-[min(520px,calc(100vh-8rem))] w-full">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 0.985, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.99, y: -10 }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                {scenes[step]}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}

/* ─── vertical sequence (mobile / reduced motion) ───────────────── */

function MobileStory() {
  return (
    <section
      id="how-it-works"
      className="relative scroll-mt-28 px-4 sm:px-6"
      aria-label="How Sonara turns scattered ideas into something real"
    >
      <div className="mx-auto flex max-w-md flex-col gap-20 rounded-3xl border border-border bg-card/50 px-6 py-16 sm:px-8 sm:py-24">
        {STEPS.map((s, i) => {
          const stage =
            i === 0 ? (
              <div className="flex flex-col gap-3">
                {SCATTER_POS.map((p, j) => (
                  <motion.div
                    key={p.type}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.5, delay: j * 0.07, ease: EASE }}
                  >
                    <SourceSnip type={p.type} />
                  </motion.div>
                ))}
              </div>
            ) : i === 1 ? (
              <div className="flex flex-col items-center gap-2 py-6">
                {(["x", "substack", "linkedin", "web", "note"] as SourceType[]).map((t) => (
                  <div key={t} className="w-full max-w-[280px]">
                    <SourceSnip type={t} />
                  </div>
                ))}
              </div>
            ) : i === 2 ? (
              <div className="flex justify-center">
                <CollectionCard className="w-full max-w-[348px]" />
              </div>
            ) : i === 3 ? (
              <PickerScene />
            ) : (
              <OutputScene />
            );

          return (
            <div key={s.copy}>
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[10px] tabular-nums tracking-widest text-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="h-px flex-1 bg-border" aria-hidden="true" />
              </div>
              <motion.div
                className="mt-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                <h2 className="text-[30px] font-semibold leading-tight tracking-tighter text-foreground">
                  {s.copy}
                </h2>
                <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">{s.sub}</p>
              </motion.div>
              <motion.div
                className="mt-8"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
              >
                {stage}
              </motion.div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function TransformStory() {
  const prefersReducedMotion = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const fn = () => setIsDesktop(mq.matches);
    fn();
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);

  if (isDesktop && !prefersReducedMotion) return <StickyStory />;
  return <MobileStory />;
}