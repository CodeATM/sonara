"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { PodcastStudioScript } from "@/types/podcast-studio";
import { ScriptPanel } from "./script-panel";
import { GenerationStatus } from "./generation-status";
import { computeStudioLiveMetrics } from "@/lib/podcast/studio-metrics";

export interface ScriptContainerProps {
  script: PodcastStudioScript;
  onScriptChange?: (script: PodcastStudioScript) => void;
  /** Target duration in seconds (from user config). */
  targetSeconds?: number;
  /** Whether generation is in progress. */
  isGenerating?: boolean;
  /** Optional status message during generation. */
  statusMessage?: string;
  /** Whether the script is editable. */
  editable?: boolean;
  /** Optional className for the outer container. */
  className?: string;
}

/**
 * The main script container — auto-grows to fit its content with no internal
 * scroll. Combines the generation status indicator with the script panel.
 * The page itself scrolls, not a nested box.
 */
export function ScriptContainer({
  script,
  onScriptChange,
  targetSeconds,
  isGenerating = false,
  statusMessage,
  editable = true,
  className,
}: ScriptContainerProps) {
  const metrics = React.useMemo(
    () =>
      computeStudioLiveMetrics({
        title: script.title,
        description: script.description,
        blocks: script.blocks,
        transitions: script.transitions,
        breaks: script.breaks,
        speakingRateWpm: script.duration.speakingRateWpm,
      }),
    [script]
  );

  // Use config duration or compute from word count
  const effectiveTargetSeconds =
    targetSeconds ?? Math.round((metrics.spokenWords / script.duration.speakingRateWpm) * 60);

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {/* Duration status indicator */}
      <GenerationStatus
        targetSeconds={effectiveTargetSeconds}
        actualSeconds={metrics.totalSeconds}
        wordCount={metrics.spokenWords}
        speakingRateWpm={script.duration.speakingRateWpm}
        isGenerating={isGenerating}
        statusMessage={statusMessage}
      />

      {/* Script content — auto-grows, no internal scroll */}
      <div className="min-h-0">
        <ScriptPanel
          script={script}
          onScriptChange={onScriptChange}
          editable={editable}
        />
      </div>

      {/* Transitions (if any) */}
      {script.transitions.length > 0 && (
        <div className="space-y-2 px-1">
          <span className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider">
            Transitions
          </span>
          {script.transitions.map((transition) => (
            <div
              key={transition.transitionId}
              className="flex items-center gap-2 text-[11px] text-muted-foreground"
            >
              <span className="text-primary font-bold">
                {transition.fromBlockId} → {transition.toBlockId}
              </span>
              <span>·</span>
              <span>{transition.dialogue.length} line{transition.dialogue.length === 1 ? "" : "s"}</span>
            </div>
          ))}
        </div>
      )}

      {/* Breaks summary (if any) */}
      {script.breaks.length > 0 && (
        <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground/60 px-1">
          <span>{script.breaks.length} break{script.breaks.length === 1 ? "" : "s"}</span>
          <span>·</span>
          <span>
            {script.breaks.reduce((sum, b) => sum + b.durationSeconds, 0)}s total
          </span>
        </div>
      )}
    </div>
  );
}
