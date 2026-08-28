"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Animated pipeline showing: Platform icons → Sonara node → Output cards.
 * Uses Framer Motion for all animation, CSS variables for theming.
 */
export function PipelineVisual() {
  const prefersReducedMotion = useReducedMotion();
  const d = prefersReducedMotion ? 0 : 1;

  const platforms = [
    { name: "X", color: "#f4f4f5", icon: "X" },
    { name: "Instagram", color: "#E1306C", icon: "IG" },
    { name: "Twitter", color: "#1DA1F2", icon: "TW" },
  ];

  const outputs = [
    { name: "Article", icon: "Aa", desc: "Long-form content" },
    { name: "Podcast", icon: "🎙", desc: "Script + audio" },
    { name: "Newsletter", icon: "✉", desc: "Email editions" },
  ];

  return (
    <div className="relative w-full rounded-2xl border border-border bg-card/60 backdrop-blur-sm overflow-hidden p-8 sm:p-12">
      {/* Subtle inner glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(139,92,246,0.06) 0%, transparent 70%)",
        }}
      />

      <div className="relative flex flex-col md:flex-row items-center justify-center gap-6 md:gap-4 lg:gap-8">
        {/* Input platforms */}
        <div className="flex flex-row md:flex-col items-center gap-4">
          {platforms.map((p, i) => (
            <motion.div
              key={p.name}
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.5,
                delay: d * (0.8 + i * 0.12),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex items-center gap-3 rounded-xl border border-border bg-background/60 px-4 py-3 hover:border-primary/30 transition-colors duration-200"
            >
              <div
                className="h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
                style={{ background: p.color }}
              >
                {p.icon}
              </div>
              <span className="text-sm font-medium text-foreground hidden sm:block">
                {p.name}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Connector lines — input to Sonara */}
        <div className="hidden md:flex flex-col items-center justify-center w-20 shrink-0" aria-hidden="true">
          <svg width="80" height="80" viewBox="0 0 80 80" fill="none" className="overflow-visible">
            {/* Dashed animated lines from each platform to center */}
            {[12, 40, 68].map((y, i) => (
              <motion.line
                key={i}
                x1="0" y1={y} x2="36" y2="40"
                className="stroke-border"
                strokeWidth="1"
                strokeDasharray="4 4"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.6, delay: d * (1.0 + i * 0.1) }}
              />
            ))}
          </svg>
        </div>

        {/* Central Sonara node */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: 0.6,
            delay: d * 1.0,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative flex items-center justify-center"
        >
          {/* Pulse ring */}
          <motion.div
            className="absolute inset-0 rounded-2xl border border-primary/20"
            animate={
              prefersReducedMotion
                ? {}
                : { scale: [1, 1.15, 1], opacity: [0.3, 0, 0.3] }
            }
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-primary to-accent-foreground flex items-center justify-center shadow-lg shadow-primary/30">
            <div className="text-center">
              <div className="text-white text-2xl font-bold">S</div>
              <div className="text-white/70 text-[10px] font-medium tracking-wider uppercase">
                Sonara
              </div>
            </div>
          </div>
        </motion.div>

        {/* Connector lines — Sonara to output */}
        <div className="hidden md:flex flex-col items-center justify-center w-20 shrink-0" aria-hidden="true">
          <svg width="80" height="80" viewBox="0 0 80 80" fill="none" className="overflow-visible">
            {[12, 40, 68].map((y, i) => (
              <motion.line
                key={i}
                x1="44" y1="40" x2="80" y2={y}
                className="stroke-primary"
                strokeWidth="1"
                strokeDasharray="4 4"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.5 }}
                transition={{ duration: 0.6, delay: d * (1.3 + i * 0.1) }}
              />
            ))}
          </svg>
        </div>

        {/* Output cards */}
        <div className="flex flex-row md:flex-col items-center gap-4">
          {outputs.map((o, i) => (
            <motion.div
              key={o.name}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.5,
                delay: d * (1.3 + i * 0.12),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex items-center gap-3 rounded-xl border border-border bg-background/60 px-4 py-3 hover:border-primary/30 transition-colors duration-200"
            >
              <div className="h-8 w-8 rounded-lg flex items-center justify-center text-sm bg-accent text-primary shrink-0">
                {o.icon}
              </div>
              <div className="hidden sm:block">
                <div className="text-sm font-medium text-foreground">{o.name}</div>
                <div className="text-[10px] text-muted-foreground">{o.desc}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Animated data flow particles — desktop only */}
      <div className="hidden md:block absolute inset-0 pointer-events-none" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="absolute h-1 w-1 rounded-full bg-primary"
            style={{ left: "30%", top: "50%" }}
            animate={
              prefersReducedMotion
                ? {}
                : {
                    x: [0, 120, 240],
                    y: [i * 28 - 28, 0, i * 28 - 28],
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0],
                  }
            }
            transition={{
              duration: 2.4,
              repeat: Infinity,
              delay: i * 0.8,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
    </div>
  );
}
