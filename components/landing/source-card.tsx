"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { BadgeCheck, Clock, Globe, Heart, MessageCircle, Repeat2 } from "lucide-react";
import { XLogo, LinkedInLogo, SubstackLogo } from "./source-icons";
import { BrandIcon } from "@/components/layout/brand-icon";

export type SourceType = "x" | "substack" | "linkedin" | "web" | "note";

const ATTRS = {
  x: "bg-gradient-to-br from-[#404040] to-[#1a1a1a]",
  substack: "bg-gradient-to-br from-[#ff8330] to-[#f86a1f]",
  linkedin: "bg-gradient-to-br from-[#3aa5e0] to-[#0a66c2]",
  web: "bg-gradient-to-br from-primary to-accent-foreground",
  note: "bg-gradient-to-br from-accent-foreground to-primary",
} satisfies Record<SourceType, string>;

export function SourceBadge({
  type,
  size = "md",
  className,
}: {
  type: SourceType;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const glyph =
    size === "lg" ? "h-7 w-7" : size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";

  if (type === "x") {
    return (
      <span className={cn("grid place-items-center", className)}>
        <XLogo className={glyph} />
      </span>
    );
  }
  if (type === "substack") {
    return (
      <span className={cn("grid place-items-center", className)}>
        <SubstackLogo className={cn(glyph, "text-[#ff6719]")} />
      </span>
    );
  }
  if (type === "linkedin") {
    return (
      <span className={cn("grid place-items-center", className)}>
        <LinkedInLogo className={cn(glyph, "text-[#0a66c2]")} />
      </span>
    );
  }
  if (type === "web") {
    return (
      <span
        className={cn(
          "grid place-items-center rounded-md text-primary-foreground",
          size === "lg" ? "h-11 w-11" : size === "md" ? "h-7 w-7" : "h-6 w-6",
          ATTRS.web,
          className,
        )}
      >
        <Globe className={size === "lg" ? "h-5 w-5" : size === "md" ? "h-3.5 w-3.5" : "h-3 w-3"} />
      </span>
    );
  }
  return (
    <span className={cn("grid place-items-center", className)}>
      <BrandIcon size={size === "lg" ? 28 : size === "md" ? 18 : 15} className="rounded-[8px]" />
    </span>
  );
}

function Avatar({ initials, className }: { initials: string; className?: string }) {
  return (
    <span
      className={cn(
        "grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white",
        className,
      )}
    >
      {initials}
    </span>
  );
}

/** Compact fragment chip — used inside the scroll story scenes. */
export function SourceSnip({ type }: { type: SourceType }) {
  const content: Record<SourceType, { line: string; meta: string }> = {
    x: { line: "“AI agents need a mandate.”", meta: "@mayacodes · 2h" },
    substack: { line: "“The new capital is context.”", meta: "8 min read" },
    linkedin: { line: "“Constraints are a feature.”", meta: "128 reactions" },
    web: { line: "“Every company runs on context.”", meta: "thecontextreport.com" },
    note: { line: "Idea: turn all of this into one piece", meta: "3 saved items" },
  };
  const c = content[type];
  return (
    <div className="w-56 rounded-xl border border-border bg-card/90 p-3 shadow-xs backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <SourceBadge type={type} size="sm" className="h-5 w-5" />
        <span className="truncate text-[11px] font-medium text-muted-foreground">{c.meta}</span>
      </div>
      <p className="mt-2 truncate text-[12px] font-medium leading-snug text-foreground">{c.line}</p>
    </div>
  );
}

export interface SourceCardProps {
  type: SourceType;
  className?: string;
  style?: CSSProperties;
}

export function SourceCard({ type, className, style }: SourceCardProps) {
  const root = cn(
    "group min-w-0 rounded-2xl border border-border bg-card p-5",
    "shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
    "transition-[border-color,box-shadow,transform] duration-200 ease-out",
    "hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_12px_36px_-16px_rgba(13,116,206,0.28)]",
    className,
  );

  if (type === "x") {
    return (
      <div className={root} style={style}>
        <div className="flex items-center gap-2.5">
          <Avatar initials="MC" className={ATTRS.x} />
          <div className="min-w-0 flex-1 leading-tight">
            <div className="flex items-center gap-1 text-[13px] font-semibold text-foreground">
              Maya Chen <BadgeCheck className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="text-[11px] text-muted-foreground">@mayacodes</div>
          </div>
          <XLogo className="h-3.5 w-3.5 text-foreground/50" />
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-foreground/90">
          AI agents aren&#8217;t just pipelines with a page of prompts. The ones that matter are
          systems with memory, judgment, and a mandate.
        </p>
        <div className="mt-4 flex items-center gap-4 text-[11px] text-muted-foreground">
          <span>2h</span>
          <span className="inline-flex items-center gap-1">
            <Heart className="h-3 w-3" /> 1.2K
          </span>
          <span className="inline-flex items-center gap-1">
            <Repeat2 className="h-3 w-3" /> 348
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="h-3 w-3" /> 42
          </span>
        </div>
      </div>
    );
  }

  if (type === "substack") {
    return (
      <div className={root} style={style}>
        <div className="flex items-center gap-2">
          <SubstackLogo className="h-4 w-4 text-[#ff6719]" />
          <span className="text-[12px] font-semibold tracking-tight text-foreground">Substack</span>
          <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-widest text-muted-foreground">
            <span className="h-1 w-1 rounded-full bg-primary" /> New
          </span>
        </div>
        <h4 className="mt-3 text-[15px] font-semibold leading-snug tracking-tight text-foreground">
          The New Capital of Software Is Context
        </h4>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
          The most interesting work right now isn&#8217;t in the models. It&#8217;s in the systems that
          decide what a model gets to see.
        </p>
        <div className="mt-4 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Clock className="h-3 w-3" /> 8 min read
        </div>
      </div>
    );
  }

  if (type === "linkedin") {
    return (
      <div className={root} style={style}>
        <div className="flex items-center gap-2.5">
          <Avatar initials="DO" className={ATTRS.linkedin} />
          <div className="min-w-0 flex-1 leading-tight">
            <div className="flex items-center gap-1 text-[13px] font-semibold text-foreground">
              Daniel Osei <BadgeCheck className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="truncate text-[11px] text-muted-foreground">
              Principal @ Northwind
            </div>
          </div>
          <LinkedInLogo className="h-3.5 w-3.5 text-[#0a66c2]" />
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-foreground/90">
          What I learned shipping a product to 10,000 users in six weeks: constraints are a
          feature. Here&#8217;s the thread&#8230;
        </p>
        <div className="mt-4 flex items-center gap-4 text-[11px] text-muted-foreground">
          <span>12h</span>
          <span className="inline-flex items-center gap-1">
            <span aria-hidden="true" className="-ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-primary/15 text-[8px] font-bold text-primary">L</span>
            <span aria-hidden="true" className="-ml-2 inline-flex h-4 w-4 items-center justify-center rounded-full bg-warning/15 text-[8px] font-bold text-warning">★</span>
            128 reactions
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="h-3 w-3" /> 41
          </span>
        </div>
      </div>
    );
  }

  if (type === "web") {
    return (
      <div className={root} style={style}>
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-primary/10 text-primary">
            <Globe className="h-3.5 w-3.5" />
          </span>
          <span className="text-[11px] font-medium text-muted-foreground">
            thecontextreport.com
          </span>
        </div>
        <h4 className="mt-3 text-[15px] font-semibold leading-snug tracking-tight text-foreground">
          Why Every Company Will Soon Run on Context
        </h4>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
          The teams building on top of foundation models are discovering that ownership of context —
          not parameter count — is what compounds.
        </p>
        <div className="mt-4 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Clock className="h-3 w-3" /> Read · 5 min
        </div>
      </div>
    );
  }

  return (
    <div className={root} style={style}>
      <div className="flex items-center gap-2">
        <BrandIcon size={18} className="rounded-md" />
        <span className="text-[12px] font-semibold tracking-tight text-foreground">Your note</span>
      </div>
      <p className="mt-3 text-[13px] italic leading-relaxed text-foreground/90">
        Weeks of saves about agents, context, and workflows — links, summaries, screenshots. This is
        the thread that ties them together.
      </p>
      <div className="mt-4 flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
        3 saved items
      </div>
    </div>
  );
}