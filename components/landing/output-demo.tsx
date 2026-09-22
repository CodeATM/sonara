"use client";

import { useState, type ReactElement } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  ChartNoAxesColumn,
  Heart,
  MessageCircle,
  Pause,
  Play,
  Repeat2,
  SkipBack,
  SkipForward,
  Volume2,
} from "lucide-react";
import { BrandIcon } from "@/components/layout/brand-icon";
import { SourceBadge, type SourceType } from "./source-card";

const EASE = [0.22, 1, 0.36, 1] as const;

const TABS = [
  { id: "article", label: "Article" },
  { id: "thread", label: "Thread" },
  { id: "newsletter", label: "Newsletter" },
  { id: "podcast", label: "Podcast" },
] as const;

type Tab = (typeof TABS)[number]["id"];

const WAVE_HEIGHTS = Array.from({ length: 64 }, (_, i) => 0.22 + 0.62 * Math.abs(Math.sin(i * 0.42 + 0.3)));
const PLAYED = 42;

function SourceChips({ items }: { items: SourceType[] }) {
  const LABELS: Record<SourceType, string> = {
    x: "X",
    substack: "Substack",
    linkedin: "LinkedIn",
    web: "Web",
    note: "Notes",
  };
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {items.map((t) => (
        <span
          key={t}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 py-1 pl-1.5 pr-2.5 text-[10px] font-medium text-muted-foreground"
        >
          <SourceBadge type={t} size="sm" className="h-3.5 w-3.5" />
          {LABELS[t]}
        </span>
      ))}
      <span className="text-[10px] text-muted-foreground">24 sources</span>
    </div>
  );
}

function ArticlePreview() {
  return (
    <article className="mx-auto w-full max-w-[560px] rounded-2xl border border-border bg-card p-8 sm:p-10">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
        Perspective · from 24 sources
      </p>
      <h3 className="mt-4 font-serif text-[28px] font-medium leading-[1.15] tracking-tight text-foreground sm:text-[32px]">
        AI Agents Need Context, Not Just Code
      </h3>
      <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
        The teams winning with AI aren&#8217;t the ones with the biggest models — they&#8217;re the ones
        that decide what the model gets to see.
      </p>
      <div className="mt-6 flex items-center gap-3 border-t border-border pt-5 text-[12px] text-muted-foreground">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-[#404040] to-[#1a1a1a] text-[9px] font-bold text-white">
          MC
        </span>
        <span>From your collection</span>
        <span aria-hidden="true">·</span>
        <span>8 min read</span>
        <span className="ml-auto font-mono">v1 · 1,240 words</span>
      </div>

      <div className="mt-8 space-y-5">
        <p className="font-serif text-[16px] leading-[1.75] text-foreground/85">
          Every few months a new model ships and the question resets: <em>what can this thing
          do?</em> The better question is quieter — <em>what does it know?</em> The teams pulling
          ahead aren&#8217;t chasing parameters. They&#8217;re engineering context.
        </p>
        <blockquote className="border-l-2 border-primary pl-5 font-serif text-[17px] italic leading-relaxed text-foreground/75">
          Context is the new compute. The value is no longer in the model — it&#8217;s in everything
          the model gets to see before it speaks.
        </blockquote>
        <div className="h-40 rounded-xl border border-border bg-gradient-to-br from-muted via-card to-primary/[0.06]">
          <div className="flex h-full items-end justify-between gap-2 p-5">
            {[0.35, 0.6, 0.9, 0.5, 0.75, 0.42, 0.66, 0.85, 0.4, 0.6].map((h, i) => (
              <div
                key={i}
                className="w-4 rounded-t bg-primary/35"
                style={{ height: `${h * 100}%` }}
              />
            ))}
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground">
          Fig. 1 — Context, visualized as the sources gathered behind this article.
        </p>
        <p className="font-serif text-[16px] leading-[1.75] text-foreground/85">
          Across threads, newsletters, long reads, and quiet notes scrawled at odd hours, the same
          conviction keeps surfacing. Own the context, and the output follows.
        </p>
      </div>

      <div className="mt-8 border-t border-border pt-5">
        <SourceChips items={["x", "substack", "linkedin", "web", "note"]} />
      </div>
    </article>
  );
}

const THREAD_POSTS = [
  { n: "1", text: "AI agents aren't just pipelines with a page of prompts." },
  { n: "2", text: "The ones that matter are systems with memory, judgment, and a mandate. I've been gathering evidence for weeks — here it is, in one place." },
  { n: "3", text: "Context is the new compute.", highlight: true },
  { n: "4", text: "One collection, 24 sources — and this thread basically writes itself. That's the whole promise." },
];

function ThreadPreview() {
  return (
    <div className="mx-auto w-full max-w-[520px]">
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-primary to-accent-foreground text-[12px] font-bold text-white">
            Y
          </span>
          <div className="leading-tight">
            <div className="text-[13px] font-semibold text-foreground">You</div>
            <div className="text-[11px] text-muted-foreground">@yourhandle · 24 sources</div>
          </div>
          <span className="ml-auto text-[10px] font-semibold uppercase tracking-widest text-primary">
            Thread
          </span>
        </div>

        <div className="mt-6 space-y-0">
          {THREAD_POSTS.map((p, i) => (
            <div key={p.n} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-border bg-muted/60 font-mono text-[10px] text-muted-foreground">
                  {p.n}
                </span>
                {i < THREAD_POSTS.length - 1 && <span className="my-1 w-px flex-1 bg-border" aria-hidden="true" />}
              </div>
              <div className="pb-6">
                <p
                  className={cn(
                    "text-[13.5px] leading-relaxed",
                    p.highlight
                      ? "rounded-xl border border-primary/20 bg-primary/[0.06] px-3.5 py-2.5 font-serif text-[15px] italic text-foreground"
                      : "text-foreground/90",
                  )}
                >
                  {p.text}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-5 border-t border-border pt-4 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><MessageCircle className="h-3.5 w-3.5" /> 42</span>
          <span className="inline-flex items-center gap-1.5"><Repeat2 className="h-3.5 w-3.5" /> 1.2K</span>
          <span className="inline-flex items-center gap-1.5"><Heart className="h-3.5 w-3.5" /> 348</span>
          <span className="inline-flex items-center gap-1.5"><ChartNoAxesColumn className="h-3.5 w-3.5" /> 8.4K</span>
          <span className="ml-auto font-mono text-[10px]">Preview · 4 of 14</span>
        </div>
      </div>
    </div>
  );
}

function NewsletterPreview() {
  return (
    <div className="mx-auto w-full max-w-[520px] rounded-2xl border border-border bg-card p-5 shadow-[0_20px_50px_-30px_rgba(139,92,246,0.4)] sm:p-6">
      {/* Mail chrome */}
      <div className="flex items-center gap-2 rounded-t-xl border border-b-0 border-border bg-muted/40 px-4 py-2.5">
        <span className="h-2 w-2 rounded-full bg-border" />
        <span className="h-2 w-2 rounded-full bg-border" />
        <span className="h-2 w-2 rounded-full bg-border" />
        <span className="ml-2 text-[11px] font-medium text-muted-foreground">Sonara Editions</span>
      </div>

      <div className="rounded-b-xl border border-border bg-card p-6 sm:p-8">
        <div className="flex items-center gap-2.5 text-[11px] text-muted-foreground">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-muted">
            <BrandIcon size={16} />
          </span>
          <span>hello@sonara.app</span>
          <span aria-hidden="true">·</span>
          <span>to me</span>
          <span className="ml-auto">Tue 9:14 AM</span>
        </div>
        <p className="mt-4 text-[14px] font-semibold text-foreground">
          The Context Edition — AI Agents, gathered from 24 sources
        </p>

        <div className="mt-5 space-y-5">
          <div className="rounded-xl bg-muted/50 p-6 dark:bg-background/50">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Featured
            </p>
            <h4 className="mt-2 font-serif text-[20px] font-medium leading-snug tracking-tight text-foreground">
              AI Agents Need Context, Not Just Code
            </h4>
            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
              The teams winning with AI are the ones that decide what the model gets to see. A
              reading from everything you saved this week.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border p-4">
              <p className="font-serif text-[15px] font-medium leading-snug text-foreground">
                The mandate problem
              </p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
                Agents need a goal and a stopping condition, not just tools.
              </p>
            </div>
            <div className="rounded-xl border border-border p-4">
              <p className="font-serif text-[15px] font-medium leading-snug text-foreground">
                Memory as moat
              </p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
                What a system remembers beats what a model can do.
              </p>
            </div>
          </div>

          <div>
            <a href="#" onClick={(e) => e.preventDefault()} className="group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[12px] font-semibold text-primary-foreground transition-all duration-200 hover:brightness-110">
              Read the full edition
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>

        <p className="mt-6 border-t border-border pt-4 text-[10px] leading-relaxed text-muted-foreground">
          You&#8217;re receiving this because you saved 24 sources this week. Manage your
          preferences or <span className="underline underline-offset-2">unsubscribe</span>.
        </p>
      </div>
    </div>
  );
}

function PodcastPreview() {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="mx-auto w-full max-w-[520px] rounded-2xl border border-border bg-card p-6 shadow-[0_20px_50px_-30px_rgba(139,92,246,0.4)] sm:p-7">
      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        <span>Episode 12</span>
        <span>18 min</span>
      </div>

      <div className="mt-5 flex items-center gap-5">
        <div className="relative grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-primary/80 via-accent-foreground to-primary">
          <BrandIcon size={40} className="opacity-90" />
        </div>
        <div className="min-w-0">
          <h4 className="font-serif text-[20px] font-medium leading-snug tracking-tight text-foreground">
            The Context Episode
          </h4>
          <p className="mt-1 text-[12px] text-muted-foreground">
            Marion Cole &amp; Sam Okoro
          </p>
          <p className="mt-2 text-[11px] text-muted-foreground">
            Generated from a 24-source collection
          </p>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex h-10 items-end gap-[3px]">
          {WAVE_HEIGHTS.map((h, i) => (
            <span
              key={i}
              className={cn(
                "flex-1 rounded-full",
                i < PLAYED ? "bg-primary" : "bg-border",
                playing && i % 2 === 0 ? "son-eq-bar bg-primary/80" : "",
              )}
              style={{ height: `${h * 100}%` }}
            />
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[10px] tabular-nums text-muted-foreground">
          <span>12:40</span>
          <span>18:20</span>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-center gap-6 border-t border-border pt-5">
        <button
          type="button"
          aria-label="Back 15 seconds"
          className="text-muted-foreground transition-colors duration-150 hover:text-foreground"
        >
          <SkipBack className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pause episode" : "Play episode"}
          className="grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-all duration-200 hover:brightness-110 active:scale-[0.96]"
        >
          {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 translate-x-px" />}
        </button>
        <button
          type="button"
          aria-label="Forward 15 seconds"
          className="text-muted-foreground transition-colors duration-150 hover:text-foreground"
        >
          <SkipForward className="h-5 w-5" />
        </button>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Volume2 className="h-4 w-4" /> 1x
        </span>
      </div>
    </div>
  );
}

const PREVIEWS: Record<Tab, () => ReactElement> = {
  article: ArticlePreview,
  thread: ThreadPreview,
  newsletter: NewsletterPreview,
  podcast: PodcastPreview,
};

export function OutputDemos() {
  const [tab, setTab] = useState<Tab>("article");
  const Preview = PREVIEWS[tab];

  return (
    <section id="product" className="relative scroll-mt-16 py-28 sm:py-36">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-px max-w-5xl"
        aria-hidden="true"
        style={{
          background: "linear-gradient(90deg, transparent, rgba(139,92,246,0.25), transparent)",
        }}
      />
      <div className="mx-auto max-w-6xl px-6">
        {/* Head */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
            One idea, many ways to create
          </p>
          <h2 className="mt-5 text-balance text-4xl font-semibold leading-[1.05] tracking-tighter text-foreground sm:text-5xl">
            Same collection. Your voice. Any shape.
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground">
            The piece you saw become an article is already a thread, a newsletter, and a podcast.
            Pick a format — nothing else changes.
          </p>
          <div className="mt-7 flex justify-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5">
              <SourceBadge type="note" size="sm" className="h-4 w-4" />
              <span className="text-[12px] text-muted-foreground">
                From <span className="font-medium text-foreground">AI Agents</span> · 24 sources
              </span>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
          className="mt-12 flex justify-center"
        >
          <div
            className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-full border border-border bg-card p-1"
            role="tablist"
            aria-label="Output formats"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "relative rounded-full px-5 py-2 text-[12px] font-semibold uppercase tracking-wider transition-colors duration-200",
                  tab === t.id ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab === t.id && (
                  <motion.span
                    layoutId="output-tab-pill"
                    className="absolute inset-0 rounded-full bg-primary"
                    transition={{ type: "spring", bounce: 0.18, duration: 0.5 }}
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Previews */}
        <div className="mt-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 14, scale: 0.995 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.995 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <Preview />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}