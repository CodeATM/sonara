"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FileText, List, Mail, Mic, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { SourceBadge, SourceCard, type SourceType } from "./source-card";
import { CollectionCard } from "./collection-card";

const EASE = [0.22, 1, 0.36, 1] as const;

const STACK: { type: SourceType; rotate: number }[] = [
  { type: "x", rotate: -7 },
  { type: "substack", rotate: 3.5 },
  { type: "note", rotate: -2 },
];

const CAPTURES: { id: number; type: SourceType; title: string; time: string }[] = [
  { id: 1, type: "x", title: "@dvictor — agents rearrange process", time: "now" },
  { id: 2, type: "web", title: "How Anthropic designs skills", time: "now" },
  { id: 3, type: "substack", title: "Strange Loop Quarterly #48", time: "2m" },
  { id: 4, type: "linkedin", title: "Why AI doesn’t ship software", time: "4m" },
  { id: 5, type: "note", title: "Your note — the context thesis", time: "9m" },
];

const FORMATS = [
  { icon: FileText, label: "Article" },
  { icon: List, label: "Thread" },
  { icon: Mail, label: "Newsletter" },
  { icon: Mic, label: "Podcast" },
] as const;

function cycleFrom<T>(arr: T[], start: number, n: number): T[] {
  return Array.from({ length: n }, (_, k) => arr[(start + k) % arr.length]);
}

export function HeroStage({ reduce }: { reduce: boolean }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((v) => v + 1), 3200);
    return () => clearInterval(t);
  }, [reduce]);

  const rows = cycleFrom(CAPTURES, i, 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 28, scale: reduce ? 1 : 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.85, delay: reduce ? 0 : 0.35, ease: EASE }}
      className="relative mx-auto w-full max-w-6xl"
    >
      {!reduce && (
        <>
          <span className="son-float pointer-events-none absolute -left-1 top-[22%] z-20 hidden rounded-full border border-border bg-card/90 px-3 py-1.5 text-[11px] font-medium text-muted-foreground shadow-sm backdrop-blur xl:inline-flex">
            <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
            24 sources synced
          </span>
          <span className="son-float-slow pointer-events-none absolute -right-2 top-[58%] z-20 hidden rounded-full border border-border bg-card/90 px-3 py-1.5 text-[11px] font-medium text-muted-foreground shadow-sm backdrop-blur xl:inline-flex">
            Ready in ~40s
          </span>
        </>
      )}

      <div className="relative overflow-hidden rounded-3xl border border-border bg-card/80 shadow-[0_40px_90px_-48px_rgba(13,116,206,0.28)]">
        <div className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-border" />
            <span className="h-2 w-2 rounded-full bg-border" />
            <span className="h-2 w-2 rounded-full bg-border" />
          </div>
          <p className="truncate text-[12px] font-medium text-muted-foreground">
            Sonara · <span className="text-foreground">AI Agents</span>
          </p>
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
            <Sparkles className="h-3 w-3 text-primary" />
            Live workspace
          </span>
        </div>

        <div className="grid lg:grid-cols-2">
          <div className="relative border-b border-border p-5 sm:p-7 lg:border-b-0 lg:border-r">
            <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Incoming
            </p>
            <div className="relative mx-auto h-[340px] max-w-[320px] sm:h-[380px]">
              {STACK.map((card, idx) => (
                <motion.div
                  key={card.type}
                  className="absolute inset-x-0"
                  style={{ top: idx * 72, zIndex: idx + 1 }}
                  initial={{ opacity: 0, y: reduce ? 0 : 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: reduce ? 0 : 0.55 + idx * 0.12, ease: EASE }}
                >
                  <div
                    className={cn(!reduce && "son-float")}
                    style={reduce ? undefined : { animationDelay: `${idx * 0.8}s` }}
                  >
                    <div style={{ transform: `rotate(${card.rotate}deg)` }}>
                      <SourceCard type={card.type} className="w-full shadow-lg" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 p-5 sm:p-7">
            <div>
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                One collection
              </p>
              <CollectionCard className="w-full max-w-none" />
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {!reduce && (
                    <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
                    </span>
                  )}
                  {reduce && <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />}
                  Capturing
                </span>
                <div className="hidden items-center gap-1 sm:flex">
                  {FORMATS.map((f) => (
                    <span
                      key={f.label}
                      className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 px-2 py-0.5 text-[10px] text-muted-foreground"
                    >
                      <f.icon className="h-3 w-3 text-primary" />
                      {f.label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <AnimatePresence mode="popLayout" initial={false}>
                  {rows.map((r, idx) => (
                    <motion.div
                      key={r.id}
                      layout
                      initial={{ opacity: 0, y: reduce ? 0 : -12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: reduce ? 0 : 12 }}
                      transition={{ duration: 0.32, ease: EASE }}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl border px-3 py-2",
                        idx === 0
                          ? "border-primary/25 bg-primary/[0.05]"
                          : "border-border bg-muted/20",
                      )}
                    >
                      <SourceBadge type={r.type} size="sm" className="h-5 w-5 shrink-0 rounded-md" />
                      <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-foreground">
                        {r.title}
                      </span>
                      <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">
                        {r.time}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
