"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { BrandIcon } from "@/components/layout/brand-icon";
import { SourceBadge, type SourceType } from "./source-card";

const SOURCES: { type: SourceType; count: number; label: string }[] = [
  { type: "x", count: 8, label: "X" },
  { type: "substack", count: 5, label: "Substack" },
  { type: "linkedin", count: 4, label: "LinkedIn" },
  { type: "web", count: 4, label: "Web" },
  { type: "note", count: 3, label: "Notes" },
];

const TOTAL = SOURCES.reduce((sum, s) => sum + s.count, 0);

export function CollectionCard({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div
      className={cn(
        "relative w-[348px] overflow-hidden rounded-2xl border border-border bg-card p-6",
        "shadow-[0_1px_2px_rgba(15,23,42,0.05)]",
        "transition-[border-color,box-shadow,transform] duration-300 ease-out",
        "hover:-translate-y-1 hover:border-primary/25 hover:shadow-[0_24px_60px_-24px_rgba(139,92,246,0.45)]",
        className,
      )}
      style={style}
    >
      {/* Top hairline */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(139,92,246,0.5), transparent)",
        }}
      />
      {/* Soft corner glow */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full"
        aria-hidden="true"
        style={{
          background: "radial-gradient(ellipse, rgba(139,92,246,0.10) 0%, transparent 70%)",
        }}
      />

      {/* Header */}
      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BrandIcon size={20} className="rounded-md" />
          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-foreground">
            Sonara
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
          </span>
          Synced
        </span>
      </div>

      {/* Identity */}
      <div className="relative mt-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Source collection
        </p>
        <h3 className="mt-1.5 text-[22px] font-semibold leading-tight tracking-tight text-foreground">
          AI Agents
        </h3>
        <p className="mt-2 text-[12px] text-muted-foreground">
          {TOTAL} sources · Updated 4 minutes ago
        </p>
      </div>

      {/* Breakdown */}
      <div className="relative mt-6 space-y-2.5">
        {SOURCES.map((s) => (
          <div key={s.type} className="flex items-center gap-3">
            <SourceBadge type={s.type} size="sm" className="h-5 w-5 shrink-0" />
            <span className="w-16 text-[12px] font-medium text-foreground/85">{s.label}</span>
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary/60"
                style={{ width: `${(s.count / TOTAL) * 100}%` }}
              />
            </div>
            <span className="w-5 text-right text-[11px] tabular-nums text-muted-foreground">
              {s.count}
            </span>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="relative mt-6 flex items-center justify-between border-t border-border pt-4">
        <div className="flex items-center -space-x-1.5">
          {["MC", "DO", "SP"].map((i, idx) => (
            <span
              key={i}
              className={cn(
                "grid h-6 w-6 place-items-center rounded-full border-2 border-card text-[8px] font-bold text-white",
                idx % 3 === 0
                  ? "bg-gradient-to-br from-[#404040] to-[#1a1a1a]"
                  : idx % 3 === 1
                    ? "bg-gradient-to-br from-[#3aa5e0] to-[#0a66c2]"
                    : "bg-gradient-to-br from-[#ff8330] to-[#f86a1f]",
              )}
            >
              {i}
            </span>
          ))}
          <span className="grid h-6 min-w-6 place-items-center rounded-full border-2 border-card bg-muted px-1 text-[9px] font-semibold text-muted-foreground">
            24
          </span>
        </div>
        <span className="text-[11px] font-medium text-primary">Ready to transform</span>
      </div>
    </div>
  );
}