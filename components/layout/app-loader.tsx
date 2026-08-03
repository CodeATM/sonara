import * as React from "react";

/**
 * AppLoader — full-screen branded loading state.
 *
 * Used by app/loading.tsx (and any segment-level loading.tsx).
 * Pure CSS animations — no JS timers, no framer-motion dependency.
 * All colours use semantic design tokens only.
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

        {/* Icon with rings */}
        <div className="relative flex items-center justify-center">
          {/* Outer pulse rings */}
          <span
            aria-hidden="true"
            className="loader-ring absolute h-20 w-20 rounded-2xl border border-primary/30"
          />
          <span
            aria-hidden="true"
            className="loader-ring-delayed absolute h-20 w-20 rounded-2xl border border-primary/20"
          />

          {/* Icon shell */}
          <div className="loader-icon-breathe relative flex h-16 w-16 items-center justify-center rounded-2xl shadow-lg shadow-primary/25"
            style={{
              background: "linear-gradient(135deg, hsl(262, 83%, 68%) 0%, hsl(217, 91%, 60%) 100%)",
            }}
          >
            {/* Animated waveform bars — mirrors the brand-icon SVG paths */}
            <div
              aria-hidden="true"
              className="flex items-center justify-center gap-[3px]"
            >
              {/* Bar heights mirror: dot · tall · tallest · medium · short */}
              <span className="loader-wave-1 block w-[2.5px] origin-center rounded-full bg-white"
                style={{ height: "4px" }} />
              <span className="loader-wave-2 block w-[2.5px] origin-center rounded-full bg-white"
                style={{ height: "14px" }} />
              <span className="loader-wave-3 block w-[2.5px] origin-center rounded-full bg-white"
                style={{ height: "20px" }} />
              <span className="loader-wave-4 block w-[2.5px] origin-center rounded-full bg-white"
                style={{ height: "12px" }} />
              <span className="loader-wave-5 block w-[2.5px] origin-center rounded-full bg-white"
                style={{ height: "6px" }} />
            </div>
          </div>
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
