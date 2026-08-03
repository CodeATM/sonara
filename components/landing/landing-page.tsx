"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Radio,
  Headphones,
  Shield,
  Code2,
  GitMerge,
  Mic2,
  BarChart3,
  ArrowRight,
  ChevronRight,
  Layers,
} from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";

/* ─── useReveal: observe elements and add .lp-visible when in view ─ */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".lp-reveal");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("lp-visible");
          io.unobserve(e.target);
        }
      }),
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/* ─── Pulsing status dot ─────────────────────────────────────────── */
function PulsingDot({ className = "" }: { className?: string }) {
  return (
    <span className={`relative flex h-2 w-2 ${className}`}>
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-60" />
      <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
    </span>
  );
}

function PrimaryDot() {
  return (
    <span className="relative flex h-2 w-2">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-50" />
      <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
    </span>
  );
}

/* ─── Section eyebrow label ─────────────────────────────────────── */
function EyebrowLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium tracking-widest uppercase text-muted-foreground">
      {children}
    </span>
  );
}

/* ─── Dashed vertical connector ─────────────────────────────────── */
function VerticalConnector({ h = 64 }: { h?: number }) {
  return (
    <div className="flex justify-center" aria-hidden="true">
      <svg width="1" height={h} viewBox={`0 0 1 ${h}`} fill="none">
        <line
          x1="0.5" y1="0" x2="0.5" y2={h}
          className="stroke-border"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
      </svg>
    </div>
  );
}

/* ─── Animated pipeline connector (horizontal) ───────────────────── */
function PipeConnector() {
  return (
    <div className="hidden md:flex items-center justify-center w-16 shrink-0" aria-hidden="true">
      <svg width="64" height="24" viewBox="0 0 64 24" fill="none">
        {/* Horizontal line */}
        <line
          x1="0" y1="12" x2="56" y2="12"
          className="stroke-border lp-dash-animated"
          strokeWidth="1"
        />
        {/* Arrowhead */}
        <path
          d="M52 8 L60 12 L52 16"
          className="stroke-primary"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    </div>
  );
}

/* ─── Animated waveform bars ─────────────────────────────────────── */
function HeroWave() {
  const bars = [14, 32, 56, 44, 68, 38, 52, 28, 46, 18];
  return (
    <div
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
      aria-hidden="true"
    >
      <div className="flex items-center gap-[5px] opacity-[0.05]">
        {bars.map((h, i) => (
          <div
            key={i}
            className="w-[3px] rounded-full bg-primary origin-center"
            style={{
              height: h,
              animation: `lp-wave 1.6s ease-in-out infinite`,
              animationDelay: `${i * 0.1}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* ─── Stream item in hero card ───────────────────────────────────── */
interface StreamItemProps {
  source: string;
  time: string;
  title: string;
  meta: string;
  gradFrom: string;
  gradTo: string;
}
function StreamItem({ source, time, title, meta, gradFrom, gradTo }: StreamItemProps) {
  return (
    <div className="flex gap-3 rounded-lg p-3 bg-background/60 border border-border/50 hover:border-border transition-colors duration-150">
      <div
        className="h-8 w-8 shrink-0 rounded-lg flex items-center justify-center text-[10px] font-bold text-white"
        style={{ background: `linear-gradient(135deg, ${gradFrom}, ${gradTo})` }}
      >
        {source[0]}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs font-semibold text-foreground truncate">{source}</span>
          <span className="text-[10px] font-mono text-muted-foreground shrink-0">{time}</span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{title}</p>
        <p className="text-[10px] font-mono text-muted-foreground/60 mt-1">{meta}</p>
      </div>
    </div>
  );
}

/* ─── Feature card ───────────────────────────────────────────────── */
function FeatureCard({
  icon, title, desc,
}: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="lp-feature-card lp-reveal rounded-xl p-5 flex flex-col gap-4 bg-card border border-border hover:border-primary/30"
      style={{ boxShadow: "none" }}>
      <div className="h-9 w-9 rounded-lg flex items-center justify-center bg-accent/60 text-primary">
        {icon}
      </div>
      <div>
        <p className="font-semibold text-sm text-foreground mb-1.5">{title}</p>
        <p className="text-xs leading-relaxed text-muted-foreground">{desc}</p>
      </div>
    </div>
  );
}

/* ─── Main component ─────────────────────────────────────────────── */
export function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  useReveal();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* ── NAVBAR ─────────────────────────────────────────────────── */}
      <header
        className="fixed inset-x-0 top-0 z-50 transition-all duration-300"
        style={{
          background: scrolled
            ? "color-mix(in srgb, var(--background) 85%, transparent)"
            : "transparent",
          backdropFilter: scrolled ? "blur(14px)" : "none",
          borderBottom: scrolled ? "1px solid var(--border)" : "1px solid transparent",
        }}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
            <Image src="/logo.png" alt="Sonara" width={28} height={28} className="rounded-lg" priority />
            <span className="text-base font-bold tracking-tight text-foreground">Sonara</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7">
            {["Platform", "Workflow", "Integrations", "Pricing"].map((item) => (
              <Link
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
              >
                {item}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-150 hidden sm:block"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-lg px-4 py-1.5 text-sm font-semibold transition-all duration-150 active:scale-95"
              style={{
                background: "linear-gradient(135deg, hsl(262,83%,68%) 0%, hsl(217,91%,60%) 100%)",
                color: "#ffffff",
                boxShadow: "0 2px 12px rgba(139,92,246,0.3)",
              }}
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* ── HERO ───────────────────────────────────────────────────── */}
      <section
        className="relative flex flex-col items-center justify-center text-center overflow-hidden"
        style={{ minHeight: "100vh", paddingTop: 80, paddingBottom: 48 }}
      >
        <HeroWave />

        {/* Ambient top glow — matches auth page orb */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none"
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse at top, rgba(139,92,246,0.10) 0%, transparent 65%)",
          }}
        />

        {/* Grid texture — identical to auth layout */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.015] dark:opacity-[0.025]"
          aria-hidden="true"
          style={{
            backgroundImage:
              "linear-gradient(var(--foreground) 1px, transparent 1px), linear-gradient(90deg, var(--foreground) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />

        {/* Top dashed connector */}
        <div className="absolute top-14 left-1/2 -translate-x-px pointer-events-none" aria-hidden="true">
          <VerticalConnector h={80} />
        </div>

        <div className="relative z-10 flex flex-col items-center gap-5 px-6 max-w-4xl mx-auto" style={{ marginTop: 48 }}>
          {/* Badge */}
          <div className="lp-hero-badge flex items-center gap-2 rounded-full border border-border bg-card/80 px-3.5 py-1.5 text-xs font-medium backdrop-blur-sm">
            <PulsingDot />
            <span className="text-muted-foreground tracking-wide">Now in public beta — built for creator teams</span>
          </div>

          {/* H1 */}
          <h1 className="lp-hero-h1 font-bold tracking-tighter leading-[0.93] text-foreground"
            style={{ fontSize: "clamp(56px, 10vw, 104px)" }}>
            Your voice,<br />
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, hsl(262,83%,68%) 0%, hsl(217,91%,60%) 100%)",
              }}
            >
              amplified.
            </span>
          </h1>

          {/* Subheading */}
          <p className="lp-hero-sub max-w-lg text-base sm:text-lg leading-relaxed text-muted-foreground">
            Sonara transforms your content into professional audio narratives —
            distributed to your audience across every major platform, automatically.
          </p>

          {/* CTAs */}
          <div className="lp-hero-cta flex flex-col sm:flex-row items-center gap-3 mt-1">
            <Link
              href="/register"
              className="flex items-center gap-2 rounded-lg px-7 py-3 text-sm font-semibold transition-all duration-150 hover:opacity-90 active:scale-[0.97]"
              style={{
                background:
                  "linear-gradient(135deg, hsl(262,83%,68%) 0%, hsl(217,91%,60%) 100%)",
                color: "#ffffff",
                boxShadow: "0 4px 20px rgba(139,92,246,0.35)",
              }}
            >
              Start creating <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="#workflow"
              className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
            >
              See how it works <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Connector to demo card */}
        <div className="relative z-10 mt-10">
          <VerticalConnector h={56} />
        </div>

        {/* ── STREAM CARD ──────────────────────────────────────────── */}
        <div
          className="lp-hero-card relative z-10 w-full max-w-xl mx-4 rounded-xl overflow-hidden bg-card border border-border"
          style={{ boxShadow: "0 0 0 1px rgba(139,92,246,0.08), 0 24px 48px rgba(0,0,0,0.15)" }}
        >
          {/* Card header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
            <div className="flex items-center gap-2.5">
              <div
                className="h-6 w-6 rounded flex items-center justify-center"
                style={{
                  background:
                    "linear-gradient(135deg, hsl(262,83%,68%), hsl(217,91%,60%))",
                }}
              >
                <span className="text-white text-[10px] font-bold">S</span>
              </div>
              <div>
                <p className="font-semibold text-xs text-foreground">Content Pipeline</p>
                <p className="text-[10px] font-mono text-muted-foreground">workspace / morning-brief</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold bg-success/10 text-success border border-success/20">
              <PulsingDot />
              LIVE
            </div>
          </div>

          {/* Stream items */}
          <div className="p-4 space-y-2.5">
            <StreamItem
              source="The Verge"
              time="3m ago"
              title="How independent creators are building sustainable audio businesses in 2025"
              meta="relevance: 0.94 · queued for synthesis"
              gradFrom="hsl(262,83%,68%)"
              gradTo="hsl(217,91%,60%)"
            />
            <StreamItem
              source="Spotify News"
              time="11m ago"
              title="Podcast listening up 40% among 25–34 year-olds — commute formats dominate"
              meta="relevance: 0.87 · processing"
              gradFrom="hsl(142,70%,49%)"
              gradTo="hsl(217,91%,60%)"
            />
            <StreamItem
              source="Creator Weekly"
              time="28m ago"
              title="Newsletter monetization strategies that convert — what's working this quarter"
              meta="relevance: 0.81 · delivered"
              gradFrom="hsl(38,92%,56%)"
              gradTo="hsl(262,83%,68%)"
            />
          </div>

          {/* Processing footer */}
          <div className="px-4 pb-4">
            <div className="flex items-center gap-2 rounded-lg px-3 py-2 bg-background/70 border border-border/60">
              <div
                className="h-1.5 flex-1 rounded-full overflow-hidden bg-border"
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: "68%",
                    background:
                      "linear-gradient(90deg, hsl(262,83%,68%), hsl(217,91%,60%))",
                    animation: "loader-progress 2.4s cubic-bezier(0.4,0,0.2,1) 0.5s both",
                  }}
                />
              </div>
              <span className="text-[10px] font-mono text-muted-foreground shrink-0">Synthesising · 68%</span>
            </div>
          </div>
        </div>

        {/* Bottom connector */}
        <div className="relative z-10">
          <VerticalConnector h={56} />
        </div>
      </section>

      {/* ── STATS ──────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-6 py-8">
        <div className="lp-reveal grid grid-cols-2 md:grid-cols-4 rounded-xl border border-border bg-card overflow-hidden">
          {[
            { value: "180K+", label: "Episodes published" },
            { value: "99.8%", label: "Delivery uptime" },
            { value: "< 45s", label: "Avg turnaround" },
            { value: "4,200+", label: "Creator workspaces" },
          ].map((stat, i) => (
            <div
              key={i}
              className="flex flex-col items-center gap-1 py-7 px-4 text-center"
              style={{ borderRight: i < 3 ? "1px solid var(--border)" : "none" }}
            >
              <span className="font-mono text-2xl font-bold tracking-tight text-foreground">
                {stat.value}
              </span>
              <span className="text-xs text-muted-foreground tracking-wide">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── WORKFLOW ───────────────────────────────────────────────── */}
      <section id="workflow" className="mx-auto max-w-6xl px-6 py-24">
        <div className="flex flex-col items-center gap-4 text-center mb-16 lp-reveal">
          <EyebrowLabel>Workflow</EyebrowLabel>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tighter text-foreground max-w-lg">
            From source to listener in three steps
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            A structured production pipeline that handles curation, writing, and
            delivery — so you stay in creative control without the operational overhead.
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-stretch gap-0">
          {/* Stage 1 */}
          <div className="lp-reveal flex-1 rounded-xl p-5 bg-card border border-border hover:border-primary/30 transition-colors duration-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-accent/60 flex items-center justify-center">
                  <Radio className="h-3.5 w-3.5 text-primary" />
                </div>
                <span className="font-mono text-xs tracking-widest uppercase text-muted-foreground">01 · Gather</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold bg-success/10 text-success border border-success/20">
                <PulsingDot /> Live
              </div>
            </div>
            <div className="border-t border-border mb-4" />
            <p className="font-semibold text-sm text-foreground mb-2">Content Gathering</p>
            <p className="text-xs leading-relaxed text-muted-foreground mb-4">
              Connect your RSS feeds, newsletters, and publication sources. Sonara continuously
              monitors and queues new content ranked by your editorial preferences.
            </p>
            <div className="rounded-lg px-3 py-2 font-mono text-xs text-muted-foreground bg-background/70 border border-border/60">
              sources: 6 · new items: 14 · queued: 3
            </div>
          </div>

          <PipeConnector />

          {/* Stage 2 */}
          <div className="lp-reveal lp-reveal-delay-1 flex-1 rounded-xl p-5 bg-card border-2 transition-colors duration-200"
            style={{ borderColor: "rgba(139,92,246,0.3)", boxShadow: "0 0 0 1px rgba(139,92,246,0.05), 0 8px 24px rgba(139,92,246,0.06)" }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg flex items-center justify-center"
                  style={{ background: "rgba(139,92,246,0.15)" }}>
                  <Layers className="h-3.5 w-3.5 text-primary" />
                </div>
                <span className="font-mono text-xs tracking-widest uppercase text-muted-foreground">02 · Produce</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                style={{ background: "rgba(139,92,246,0.12)", color: "hsl(262,83%,68%)", border: "1px solid rgba(139,92,246,0.25)" }}>
                <PrimaryDot /> Running
              </div>
            </div>
            <div className="border-t border-border mb-4" />
            <p className="font-semibold text-sm text-foreground mb-2">Script & Audio Production</p>
            <p className="text-xs leading-relaxed text-muted-foreground mb-4">
              Sonara drafts a structured script in your editorial voice, then converts it
              to broadcast-quality audio using your selected voice profile.
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {["Script ✓", "Review ✓", "Render ●", "Export ○"].map((step) => (
                <div key={step} className="rounded-lg px-2 py-1.5 font-mono text-[10px] text-muted-foreground bg-background/70 border border-border/60">
                  {step}
                </div>
              ))}
            </div>
          </div>

          <PipeConnector />

          {/* Stage 3 */}
          <div className="lp-reveal lp-reveal-delay-2 flex-1 rounded-xl p-5 bg-card border border-border hover:border-primary/30 transition-colors duration-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-accent/60 flex items-center justify-center">
                  <Headphones className="h-3.5 w-3.5 text-primary" />
                </div>
                <span className="font-mono text-xs tracking-widest uppercase text-muted-foreground">03 · Distribute</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold bg-warning/10 text-warning border border-warning/20">
                <span className="h-1.5 w-1.5 rounded-full bg-warning" /> Queue
              </div>
            </div>
            <div className="border-t border-border mb-4" />
            <p className="font-semibold text-sm text-foreground mb-2">Distribution</p>
            <p className="text-xs leading-relaxed text-muted-foreground mb-4">
              Published automatically to Spotify, Apple Podcasts, and your RSS feed.
              Transcripts, show notes, and social clips generated on delivery.
            </p>
            <div className="rounded-lg px-3 py-2 font-mono text-xs text-muted-foreground bg-background/70 border border-border/60">
              platforms: 4 · avg reach: 2,400 · next: 08:00
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ───────────────────────────────────────────────── */}
      <section id="platform" className="mx-auto max-w-6xl px-6 py-24">
        <div className="flex flex-col items-center gap-4 text-center mb-16 lp-reveal">
          <EyebrowLabel>Platform</EyebrowLabel>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tighter text-foreground">
            Everything a creator needs
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Sonara handles the production layer so you can focus on building
            your audience and deepening your expertise.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <FeatureCard
            icon={<GitMerge className="h-4 w-4" />}
            title="Consistent editorial voice"
            desc="Train Sonara on your existing content. Every episode sounds unmistakably like you — same tone, same depth, same perspective." />
          <FeatureCard
            icon={<BarChart3 className="h-4 w-4" />}
            title="Audience analytics"
            desc="Track listener retention, episode performance, and growth trends across all platforms from a single dashboard." />
          <FeatureCard
            icon={<Mic2 className="h-4 w-4" />}
            title="Voice library"
            desc="Choose from 40+ broadcast-quality voices or clone your own. Multilingual support for 28 languages." />
          <FeatureCard
            icon={<Radio className="h-4 w-4" />}
            title="Multi-source gathering"
            desc="Pull from RSS feeds, newsletters, Notion docs, and web bookmarks. One workspace for all your content signals." />
          <FeatureCard
            icon={<Shield className="h-4 w-4" />}
            title="Privacy-first"
            desc="Your content stays yours. No training on your data. GDPR compliant. Export everything at any time." />
          <FeatureCard
            icon={<Code2 className="h-4 w-4" />}
            title="API & integrations"
            desc="Connect with Zapier, Make, and 200+ tools. Full REST API for teams building custom workflows." />
        </div>
      </section>

      {/* ── TESTIMONIALS ───────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="flex flex-col items-center gap-4 text-center mb-16 lp-reveal">
          <EyebrowLabel>From creators</EyebrowLabel>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tighter text-foreground">
            Built for serious voices
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              quote: "I was publishing once a week at most. With Sonara I ship three episodes a week without burning out. The voice model captured my style after the first batch of training episodes.",
              name: "Maya Chen", role: "Independent journalist", company: "The Brief",
              gradFrom: "hsl(262,83%,68%)", gradTo: "hsl(217,91%,60%)",
            },
            {
              quote: "Our team newsletter has 12,000 subscribers. Sonara turned it into a podcast channel that now has 8,000 listeners. Same content, entirely new audience, zero extra work.",
              name: "Daniel Osei", role: "Head of Content", company: "Meridian Media",
              gradFrom: "hsl(142,70%,49%)", gradTo: "hsl(217,91%,60%)",
            },
            {
              quote: "The distribution automation alone saves us four hours a week. Every episode lands on every platform within minutes of production, with transcripts and show notes already written.",
              name: "Sofia Russo", role: "Podcast producer", company: "Undercurrent Studio",
              gradFrom: "hsl(38,92%,56%)", gradTo: "hsl(262,83%,68%)",
            },
          ].map((t, i) => (
            <div
              key={i}
              className="lp-reveal lp-feature-card rounded-xl p-5 flex flex-col gap-4 bg-card border border-border hover:border-primary/25"
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <p className="text-sm leading-relaxed text-muted-foreground flex-1">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="border-t border-border pt-4 flex items-center gap-3">
                <div
                  className="h-9 w-9 rounded-full shrink-0 flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: `linear-gradient(135deg, ${t.gradFrom}, ${t.gradTo})` }}
                >
                  {t.name[0]}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role} · {t.company}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="lp-reveal relative rounded-2xl overflow-hidden p-16 text-center flex flex-col items-center gap-6 bg-card border border-border">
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

          <EyebrowLabel>Get started free</EyebrowLabel>
          <h2 className="relative text-3xl sm:text-5xl font-bold tracking-tighter text-foreground max-w-xl">
            Start publishing today.
          </h2>
          <p className="relative max-w-md text-sm leading-relaxed text-muted-foreground">
            Free plan includes 4 episodes per month. No credit card required.
            Upgrade any time as your audience grows.
          </p>
          <div className="relative flex flex-col sm:flex-row items-center gap-3">
            <Link
              href="/register"
              className="flex items-center gap-2 rounded-lg px-8 py-3 text-sm font-semibold transition-all duration-150 hover:opacity-90 active:scale-[0.97]"
              style={{
                background:
                  "linear-gradient(135deg, hsl(262,83%,68%) 0%, hsl(217,91%,60%) 100%)",
                color: "#ffffff",
                boxShadow: "0 4px 20px rgba(139,92,246,0.35)",
              }}
            >
              Create free account <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="flex items-center gap-2 rounded-lg border px-8 py-3 text-sm font-semibold text-muted-foreground border-border hover:border-strong-border hover:text-foreground transition-all duration-150"
            >
              Sign in
            </Link>
          </div>
          <p className="relative text-xs text-muted-foreground">
            GDPR ready · No long-term contracts · Cancel any time
          </p>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────────────── */}
      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
            <div className="col-span-2 md:col-span-1 space-y-3">
              <Link href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
                <Image src="/logo.png" alt="Sonara" width={26} height={26} className="rounded-lg" />
                <span className="font-bold text-sm tracking-tight text-foreground">Sonara</span>
              </Link>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Professional audio publishing for independent creators.
              </p>
            </div>

            {[
              { title: "Product",   links: ["Features", "Workflow", "Pricing", "Changelog", "Roadmap"] },
              { title: "Company",   links: ["About", "Blog", "Careers", "Press", "Contact"] },
              { title: "Resources", links: ["Documentation", "API", "Templates", "Status", "Support"] },
              { title: "Legal",     links: ["Privacy", "Terms", "Security", "Cookies", "DPA"] },
            ].map((col) => (
              <div key={col.title} className="space-y-3">
                <p className="text-xs font-semibold tracking-widest uppercase text-foreground">
                  {col.title}
                </p>
                <ul className="space-y-2">
                  {col.links.map((l) => (
                    <li key={l}>
                      <Link href="#" className="text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground">
                        {l}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-border">
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} Sonara, Inc. All rights reserved.
            </p>
            <div className="flex items-center gap-1.5">
              <PulsingDot />
              <span className="text-xs font-mono text-muted-foreground">All systems operational</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
