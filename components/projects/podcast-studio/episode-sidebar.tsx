"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type {
  PodcastStudioScript,
  PodcastStudioResource,
} from "@/types/podcast-studio";
import { SpeakerBadge } from "./speaker-badge";
import { computeStudioLiveMetrics, formatSeconds } from "@/lib/podcast/studio-metrics";
import {
  Users,
  FileText,
  Clock,
  BookOpen,
  ChevronRight,
} from "lucide-react";

export interface EpisodeSidebarProps {
  /** The script data */
  script: PodcastStudioScript;
  /** The full resource (for metadata like generation status) */
  resource?: PodcastStudioResource;
  /** Target duration in minutes from config */
  targetDurationMinutes?: number;
  /** Callback to scroll to a specific turn */
  onScrollToTurn?: (blockId: string, index: number) => void;
  className?: string;
}

/**
 * Episode sidebar — metadata panel showing speakers, topics, and source references.
 * Visually quiet (muted-foreground, soft-surface card) to support rather than compete.
 */
export function EpisodeSidebar({
  script,
  resource,
  targetDurationMinutes,
  onScrollToTurn,
  className,
}: EpisodeSidebarProps) {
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

  // Count source references
  const sourceCount = React.useMemo(() => {
    let count = 0;
    for (const block of script.blocks) {
      for (const line of block.dialogue) {
        count += line.sourceIds?.length ?? 0;
      }
    }
    for (const transition of script.transitions) {
      for (const line of transition.dialogue) {
        count += line.sourceIds?.length ?? 0;
      }
    }
    return count;
  }, [script.blocks, script.transitions]);

  // Group turns by speaker for stats
  const speakerStats = React.useMemo(() => {
    const stats = new Map<string, { turns: number; words: number }>();
    for (const block of script.blocks) {
      for (const line of block.dialogue) {
        const existing = stats.get(line.speakerId) ?? { turns: 0, words: 0 };
        existing.turns += 1;
        existing.words += line.text
          ? line.text.split(/\s+/).filter(Boolean).length
          : 0;
        stats.set(line.speakerId, existing);
      }
    }
    return stats;
  }, [script.blocks]);

  return (
    <div
      className={cn(
        "w-64 p-4 space-y-6 select-none overflow-y-auto",
        className
      )}
    >
      {/* Speakers section */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Users className="h-3.5 w-3.5 text-muted-foreground/60" />
          <span className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider">
            Speakers
          </span>
        </div>
        <div className="space-y-2">
          {script.hosts.length === 0 ? (
            <p className="text-[11px] text-muted-foreground/60 italic">
              No speakers configured
            </p>
          ) : (
            script.hosts.map((host) => {
              const stats = speakerStats.get(host.id) ?? {
                turns: 0,
                words: 0,
              };
              return (
                <div
                  key={host.id}
                  className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-secondary/20 transition-colors"
                >
                  <SpeakerBadge
                    speaker={host}
                    size="sm"
                    showRole
                  />
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-foreground block">
                      {stats.turns}
                    </span>
                    <span className="text-[9px] text-muted-foreground/50">
                      turns
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Topics section */}
      {script.topics.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="h-3.5 w-3.5 text-muted-foreground/60" />
            <span className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider">
              Topics
            </span>
          </div>
          <div className="space-y-3">
            {script.topics.map((topic) => (
              <div
                key={topic.topicId}
                className="text-[11px] text-muted-foreground"
              >
                <p className="font-semibold text-foreground/80 break-words">
                  {topic.title}
                </p>
                {topic.summary && (
                  <p className="text-[10px] text-muted-foreground/60 mt-1 break-words leading-relaxed">
                    {topic.summary}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sources section */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <FileText className="h-3.5 w-3.5 text-muted-foreground/60" />
          <span className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider">
            Sources
          </span>
        </div>
        <div className="text-[11px] text-muted-foreground">
          <span className="font-semibold text-foreground/80">{sourceCount}</span>{" "}
          source reference{sourceCount === 1 ? "" : "s"} cited
        </div>
      </div>

      {/* Episode info */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Clock className="h-3.5 w-3.5 text-muted-foreground/60" />
          <span className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider">
            Episode Info
          </span>
        </div>
        <div className="space-y-2 text-[11px]">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Duration</span>
            <span className="font-semibold text-foreground/80">
              {formatSeconds(metrics.totalSeconds)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Words</span>
            <span className="font-semibold text-foreground/80">
              {metrics.spokenWords.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Speaking rate</span>
            <span className="font-semibold text-foreground/80">
              {script.duration.speakingRateWpm} wpm
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Breaks</span>
            <span className="font-semibold text-foreground/80">
              {script.breaks.length}
            </span>
          </div>
        </div>
      </div>

      {/* Generation status */}
      {resource && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider">
              Status
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "h-2 w-2 rounded-full",
                resource.status === "ready" && "bg-emerald-500",
                resource.status === "draft" && "bg-amber-500",
                resource.status === "failed" && "bg-destructive"
              )}
            />
            <span className="text-[11px] font-semibold text-foreground/80 capitalize">
              {resource.status}
            </span>
          </div>
          <div className="mt-2 text-[10px] text-muted-foreground/60">
            v{resource.documentVersion} ·{" "}
            {new Date(resource.updatedAt).toLocaleDateString()}
          </div>
        </div>
      )}
    </div>
  );
}
