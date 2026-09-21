import * as React from "react";
import { BrandLogo } from "@/components/layout/brand-logo";

/**
 * AppLoader — full-screen branded loading state.
 *
 * Used by app/loading.tsx (and any segment-level loading.tsx).
 * Pure CSS animations — no JS timers, no framer-motion dependency.
 * All colours use semantic design tokens only. The Sonara mark is the
 * theme-aware monochrome logo, animated like a rolling wave.
 */
export function AppLoader() {
  return (
    <div
      role="status"
      aria-label="Loading Sonara"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background"
    >
      {/* ── Top progress bar ───────────────────────────────── */}
      <div className="absolute inset-x-0 top-0 h-[2px] overflow-hidden">
        <div className="loader-progress-bar h-full w-full bg-gradient-to-r from-primary/60 via-primary to-primary/60" />
      </div>

      {/* ── Ambient orb behind icon ────────────────────────── */}
      <div
        aria-hidden="true"
        className="absolute h-[480px] w-[480px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, var(--accent-soft) 0%, transparent 65%)",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
        }}
      />

      {/* ── Centre stage ──────────────────────────────────── */}
      <div className="relative flex flex-col items-center gap-6">

        {/* Mark with rings — the logo rides a rolling wave */}
        <div className="relative flex items-center justify-center">
          <span
            aria-hidden="true"
            className="loader-ring absolute h-20 w-20 rounded-2xl border border-primary/30"
          />
          <span
            aria-hidden="true"
            className="loader-ring-delayed absolute h-20 w-20 rounded-2xl border border-primary/20"
          />
          <BrandLogo
            size={88}
            animated
            alt="Sonara"
            className="son-logo-wave"
          />
        </div>

        {/* Wordmark */}
        <div className="loader-word-in flex flex-col items-center gap-1.5">
          <span className="text-lg font-semibold tracking-tight text-foreground">
            Sonara
          </span>
          <span className="text-xs text-muted-foreground/60 tracking-widest uppercase">
            Loading
          </span>
        </div>
      </div>

      {/* ── Bottom thin shimmer track ──────────────────────── */}
      <div className="absolute bottom-8 flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            aria-hidden="true"
            className="h-1 w-1 rounded-full bg-primary/40"
            style={{
              animation: `loader-bar 1.1s ease-in-out infinite`,
              animationDelay: `${i * 0.18}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}