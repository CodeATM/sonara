"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Tab = "article" | "podcast" | "newsletter";

const tabs: { id: Tab; label: string }[] = [
  { id: "article", label: "Article" },
  { id: "podcast", label: "Podcast" },
  { id: "newsletter", label: "Newsletter" },
];

function ArticlePreview() {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="px-6 py-4 border-b border-border">
        <div className="flex items-center gap-2 mb-2">
          <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
            Ready
          </span>
          <span className="text-[10px] text-muted-foreground font-mono">
            v1 · generated 2m ago
          </span>
        </div>
        <h3 className="text-lg font-bold text-foreground tracking-tight">
          The Rise of Independent Creators in 2025
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          Based on 3 threads from @creator · 1,240 words · 5 min read
        </p>
      </div>
      <div className="px-6 py-5 space-y-3">
        <div className="space-y-2">
          <div className="h-3 bg-muted rounded w-3/4" />
          <div className="h-3 bg-muted rounded w-full" />
          <div className="h-3 bg-muted rounded w-5/6" />
        </div>
        <blockquote className="border-l-2 border-primary/40 pl-3 text-xs text-muted-foreground italic">
          &ldquo;The creator economy is shifting from platform-dependent to
          platform-agnostic. Creators who own their distribution are the ones
          thriving.&rdquo;
        </blockquote>
        <div className="space-y-2">
          <div className="h-3 bg-muted rounded w-full" />
          <div className="h-3 bg-muted rounded w-2/3" />
        </div>
        <div className="flex items-center gap-2 pt-2">
          <span className="inline-flex items-center rounded-md bg-accent px-2 py-1 text-[10px] font-medium text-muted-foreground border border-border">
            Source: Thread by @creator
          </span>
          <span className="inline-flex items-center rounded-md bg-accent px-2 py-1 text-[10px] font-medium text-muted-foreground border border-border">
            Source: @creator on IG
          </span>
        </div>
      </div>
    </div>
  );
}

function PodcastPreview() {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="px-6 py-4 border-b border-border">
        <div className="flex items-center gap-2 mb-2">
          <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
            Script
          </span>
          <span className="text-[10px] text-muted-foreground font-mono">
            episode 14 · 8 min estimated
          </span>
        </div>
        <h3 className="text-lg font-bold text-foreground tracking-tight">
          Ep. 14: Why Creators Are Going Independent
        </h3>
      </div>
      <div className="px-6 py-5 space-y-4">
        {[
          {
            host: "Host A",
            text: "Welcome back. Today we're talking about a trend that's reshaping the creator economy — the shift toward independence.",
          },
          {
            host: "Host B",
            text: "Right. And what's fascinating is how this connects to the content we've been seeing on social media this week.",
          },
          {
            host: "Host A",
            text: "Exactly. Let's dig into the data and what it means for creators who are building audiences on their own terms.",
          },
        ].map((line, i) => (
          <div key={i} className="flex gap-3">
            <div className="h-6 w-6 rounded-full bg-accent flex items-center justify-center text-[10px] font-bold text-primary shrink-0 mt-0.5">
              {line.host.split(" ")[1]}
            </div>
            <div>
              <p className="text-[10px] font-semibold text-foreground mb-0.5">
                {line.host}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {line.text}
              </p>
            </div>
          </div>
        ))}
        <div className="flex items-center gap-3 pt-2 border-t border-border">
          <div className="flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1">
            <div className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span className="text-[10px] font-semibold text-primary">
              8:24 est.
            </span>
          </div>
          <span className="text-[10px] text-muted-foreground font-mono">
            1,340 words · 2 hosts
          </span>
        </div>
      </div>
    </div>
  );
}

function NewsletterPreview() {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="px-6 py-4 border-b border-border">
        <div className="flex items-center gap-2 mb-2">
          <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
            Edition
          </span>
          <span className="text-[10px] text-muted-foreground font-mono">
            weekly · ready to send
          </span>
        </div>
        <h3 className="text-lg font-bold text-foreground tracking-tight">
          This Week in Creator Economy
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          3 stories · 480 subscribers · 42% avg open rate
        </p>
      </div>
      <div className="px-6 py-5 space-y-4">
        <div className="rounded-lg bg-muted/50 p-4 border border-border/50">
          <p className="text-[10px] font-semibold text-foreground uppercase tracking-wider mb-2">
            Top story
          </p>
          <p className="text-sm font-semibold text-foreground mb-1">
            The Independent Creator Playbook
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Three threads from this week paint a clear picture: creators who
            build independent distribution channels are outperforming those
            reliant on platform algorithms...
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-muted/50 p-3 border border-border/50">
            <p className="text-[10px] font-semibold text-foreground uppercase tracking-wider mb-1">
              Quick take
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Newsletter monetization rates are up 28% QoQ
            </p>
          </div>
          <div className="rounded-lg bg-muted/50 p-3 border border-border/50">
            <p className="text-[10px] font-semibold text-foreground uppercase tracking-wider mb-1">
              Data point
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              67% of top creators now have a newsletter
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const previews: Record<Tab, React.ReactNode> = {
  article: <ArticlePreview />,
  podcast: <PodcastPreview />,
  newsletter: <NewsletterPreview />,
};

export function OutputShowcase() {
  const [activeTab, setActiveTab] = useState<Tab>("article");

  return (
    <section className="mx-auto max-w-4xl px-6 py-24">
      <motion.div
        className="flex flex-col items-center gap-4 text-center mb-12"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium tracking-widest uppercase text-muted-foreground">
          Output showcase
        </span>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tighter text-foreground">
          See what Sonara creates
        </h2>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          Same source content. Three different outputs. All in your voice.
        </p>
      </motion.div>

      {/* Tab switcher */}
      <div className="flex justify-center mb-8">
        <div className="inline-flex items-center gap-1 rounded-full border border-border bg-card p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative rounded-full px-5 py-2 text-sm font-medium transition-colors duration-200 ${
                activeTab === tab.id
                  ? "text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {activeTab === tab.id && (
                <motion.div
                  className="absolute inset-0 rounded-full bg-primary"
                  layoutId="output-tab"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Preview panel */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          {previews[activeTab]}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
