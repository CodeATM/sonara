"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { PodcastStudioHost } from "@/types/podcast-studio";

export interface SpeakerBadgeProps {
  speaker: PodcastStudioHost;
  /** Size variant: "sm" for inline, "md" for turns, "lg" for sidebar */
  size?: "sm" | "md" | "lg";
  /** Show the speaker's role/persona below the name */
  showRole?: boolean;
  /** Whether this speaker is currently speaking (active turn) */
  isActive?: boolean;
  /** Optional click handler */
  onClick?: () => void;
  className?: string;
}

/**
 * Speaker identity badge — avatar initial + name with subtle accent tinting.
 * Uses position-based differentiation within the single-purple-accent system:
 * - Speaker 0: primary/15 background (lighter)
 * - Speaker 1: primary/25 background (slightly deeper)
 * - Speaker 2+: cycles through tint intensities
 */
export function SpeakerBadge({
  speaker,
  size = "md",
  showRole = false,
  isActive = false,
  onClick,
  className,
}: SpeakerBadgeProps) {
  const initial = speaker.name?.charAt(0)?.toUpperCase() ?? "?";

  const sizeClasses = {
    sm: "h-6 w-6 text-[10px]",
    md: "h-8 w-8 text-xs",
    lg: "h-10 w-10 text-sm",
  };

  const nameSizeClasses = {
    sm: "text-[10px]",
    md: "text-[11px]",
    lg: "text-xs",
  };

  return (
    <div
      className={cn(
        "flex items-center gap-2",
        onClick && "cursor-pointer",
        className
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {/* Avatar */}
      <div
        className={cn(
          "rounded-full flex items-center justify-center font-bold shrink-0",
          "bg-primary/15 text-primary border border-primary/20",
          "transition-all duration-200",
          sizeClasses[size],
          isActive && "ring-2 ring-primary/40 ring-offset-1 ring-offset-background"
        )}
      >
        {initial}
      </div>

      {/* Name + role */}
      <div className="min-w-0">
        <span
          className={cn(
            "font-bold text-foreground truncate block",
            nameSizeClasses[size],
            isActive ? "text-primary" : "text-foreground"
          )}
        >
          {speaker.name}
        </span>
        {showRole && speaker.role && (
          <span className="text-[9px] text-muted-foreground truncate block">
            {speaker.role}
          </span>
        )}
      </div>
    </div>
  );
}
