"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { PodcastStudioScript } from "@/types/podcast-studio";
import { computeStudioLiveMetrics, formatSeconds } from "@/lib/podcast/studio-metrics";
import {
  Clock,
  Play,
  Download,
  Settings,
  ChevronDown,
} from "lucide-react";

export interface EpisodeHeaderProps {
  /** The script data */
  script: PodcastStudioScript;
  /** Target duration in minutes from config */
  targetDurationMinutes?: number;
  /** Save status */
  saveStatus?: {
    label: string;
    icon: "ok" | "saving" | "idle" | "error";
  };
  /** Callbacks */
  onRegenerate?: () => void;
  onExport?: () => void;
  onSettings?: () => void;
  onSave?: () => void;
  className?: string;
}

/**
 * Episode header — sticky header with title, duration indicator, and primary actions.
 * Shows target vs estimated duration with color-coded status.
 */
export function EpisodeHeader({
  script,
  targetDurationMinutes,
  saveStatus,
  onRegenerate,
  onExport,
  onSettings,
  onSave,
  className,
}: EpisodeHeaderProps) {
  const metrics = React.useMemo(() => {
    return computeStudioLiveMetrics({
      title: script.title,
      description: script.description,
      blocks: script.blocks,
      transitions: script.transitions,
      breaks: script.breaks,
      speakingRateWpm: script.duration.speakingRateWpm,
    });
  }, [script]);

  const targetSeconds = targetDurationMinutes
    ? targetDurationMinutes * 60
    : script.duration.totalSeconds;
  const estimatedSeconds = metrics.totalSeconds;
  const deviation = targetSeconds > 0
    ? ((estimatedSeconds - targetSeconds) / targetSeconds) * 100
    : 0;
  const isWithinTolerance = Math.abs(deviation) <= 10;
  const isOver = deviation > 10;
  const isUnder = deviation < -10;

  const turnCount = script.blocks.reduce(
    (sum, b) => sum + b.dialogue.length,
    0
  );

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 px-4 py-3",
        "border-b border-border/10 bg-background/80 backdrop-blur-sm",
        "sticky top-0 z-20",
        className
      )}
    >
      {/* Left: Duration + stats */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Duration indicator */}
        <div className="flex items-center gap-1.5">
          <Clock
            className={cn(
              "h-4 w-4",
              isWithinTolerance && "text-emerald-500",
              isOver && "text-destructive",
              isUnder && "text-amber-500"
            )}
          />
          <span className="text-xs font-semibold text-muted-foreground">Target</span>
          <span className="text-xs font-semibold text-foreground">{formatSeconds(targetSeconds)}</span>
          <span className="text-xs text-muted-foreground/40">·</span>
          <span className="text-xs font-semibold text-muted-foreground">Est</span>
          <span
            className={cn(
              "text-xs font-semibold",
              isWithinTolerance && "text-emerald-500",
              isOver && "text-destructive",
              isUnder && "text-amber-500"
            )}
          >
            {formatSeconds(estimatedSeconds)}
          </span>
          {/* Deviation badge */}
          {!isWithinTolerance && (
            <span
              className={cn(
                "text-[9px] font-bold px-1.5 py-0.5 rounded-full",
                isOver && "bg-destructive/10 text-destructive",
                isUnder && "bg-amber-500/10 text-amber-500"
              )}
            >
              {deviation > 0 ? "+" : ""}
              {Math.round(deviation)}%
            </span>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <span>{turnCount} turns</span>
          <span>·</span>
          <span>{metrics.spokenWords.toLocaleString()} words</span>
          <span>·</span>
          <span>{script.hosts.length} host{script.hosts.length === 1 ? "" : "s"}</span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {/* Save status */}
        {saveStatus && (
          <span
            className={cn(
              "text-[10px] font-semibold",
              saveStatus.icon === "ok" && "text-emerald-500",
              saveStatus.icon === "saving" && "text-muted-foreground animate-pulse",
              saveStatus.icon === "idle" && "text-muted-foreground",
              saveStatus.icon === "error" && "text-destructive"
            )}
          >
            {saveStatus.label}
          </span>
        )}

        <button
          type="button"
          onClick={onRegenerate}
          className={cn(
            "h-8 px-3 rounded-lg flex items-center gap-1.5",
            "text-xs font-semibold text-muted-foreground",
            "hover:bg-secondary/40 hover:text-foreground",
            "transition-colors duration-200 cursor-pointer"
          )}
          title="Regenerate script"
        >
          <Settings className="h-3.5 w-3.5" />
          Regenerate
        </button>

        <button
          type="button"
          onClick={onExport}
          className={cn(
            "h-8 px-3 rounded-lg flex items-center gap-1.5",
            "text-xs font-semibold text-muted-foreground",
            "hover:bg-secondary/40 hover:text-foreground",
            "transition-colors duration-200 cursor-pointer"
          )}
          title="Export script"
        >
          <Download className="h-3.5 w-3.5" />
          Export
        </button>
      </div>
    </div>
  );
}
