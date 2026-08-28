"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Clock, Target, CheckCircle2, AlertTriangle } from "lucide-react";

export interface GenerationStatusProps {
  /** Target duration in seconds (from user config). */
  targetSeconds: number;
  /** Actual duration in seconds (computed from script). */
  actualSeconds: number;
  /** Word count of the generated script. */
  wordCount: number;
  /** Speaking rate in words per minute. */
  speakingRateWpm: number;
  /** Whether generation is in progress. */
  isGenerating?: boolean;
  /** Optional message to display (e.g., "Regenerating block 2..."). */
  statusMessage?: string;
  /** Tolerance fraction (e.g., 0.1 = 10%). */
  toleranceFraction?: number;
}

/**
 * Duration target vs actual indicator. Shows whether the generated script
 * meets the target duration, with a visual indicator and status message.
 */
export function GenerationStatus({
  targetSeconds,
  actualSeconds,
  wordCount,
  speakingRateWpm,
  isGenerating = false,
  statusMessage,
  toleranceFraction = 0.1,
}: GenerationStatusProps) {
  const toleranceSeconds = Math.max(15, Math.round(targetSeconds * toleranceFraction));
  const minSeconds = targetSeconds - toleranceSeconds;
  const maxSeconds = targetSeconds + toleranceSeconds;

  const isWithinTolerance = actualSeconds >= minSeconds && actualSeconds <= maxSeconds;
  const isUnder = actualSeconds < minSeconds;
  const isOver = actualSeconds > maxSeconds;

  const deviationPercent = targetSeconds > 0
    ? Math.round(((actualSeconds - targetSeconds) / targetSeconds) * 100)
    : 0;

  const targetMinutes = Math.floor(targetSeconds / 60);
  const targetSecs = targetSeconds % 60;
  const actualMinutes = Math.floor(actualSeconds / 60);
  const actualSecs = actualSeconds % 60;

  return (
    <div
      className={cn(
        "flex items-center gap-3 px-4 py-2.5 rounded-xl border transition-all duration-200",
        isGenerating && "animate-pulse",
        isWithinTolerance && "bg-success/5 border-success/20",
        isUnder && "bg-warning/5 border-warning/20",
        isOver && "bg-destructive/5 border-destructive/20",
        !isGenerating && !isWithinTolerance && !isUnder && !isOver && "bg-secondary/10 border-border/15"
      )}
    >
      {/* Status icon */}
      {isGenerating ? (
        <div className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      ) : isWithinTolerance ? (
        <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
      ) : isUnder ? (
        <AlertTriangle className="h-4 w-4 text-warning shrink-0" />
      ) : (
        <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />
      )}

      {/* Target vs actual */}
      <div className="flex items-center gap-2 text-xs font-semibold">
        <span className="flex items-center gap-1 text-muted-foreground">
          <Target className="h-3 w-3" />
          Target:
        </span>
        <span className="text-foreground">
          {targetMinutes}m {targetSecs.toString().padStart(2, "0")}s
        </span>
        <span className="text-muted-foreground/50">·</span>
        <span className="flex items-center gap-1 text-muted-foreground">
          <Clock className="h-3 w-3" />
          Actual:
        </span>
        <span
          className={cn(
            "font-bold",
            isWithinTolerance && "text-success",
            isUnder && "text-warning",
            isOver && "text-destructive"
          )}
        >
          {actualMinutes}m {actualSecs.toString().padStart(2, "0")}s
        </span>
        {!isGenerating && (
          <span
            className={cn(
              "text-[10px] font-bold px-1.5 py-0.5 rounded",
              isWithinTolerance && "bg-success/10 text-success",
              isUnder && "bg-warning/10 text-warning",
              isOver && "bg-destructive/10 text-destructive"
            )}
          >
            {deviationPercent > 0 ? `+${deviationPercent}%` : `${deviationPercent}%`}
          </span>
        )}
      </div>

      {/* Word count */}
      <span className="ml-auto text-[10px] font-bold text-muted-foreground/60">
        {wordCount.toLocaleString()} words · {speakingRateWpm} wpm
      </span>

      {/* Status message */}
      {statusMessage && (
        <span className="text-[10px] font-semibold text-muted-foreground ml-2">
          {statusMessage}
        </span>
      )}
    </div>
  );
}
