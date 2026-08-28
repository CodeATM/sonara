"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type {
  PodcastStudioBlock,
  PodcastStudioScript,
} from "@/types/podcast-studio";
import { SpeakerTurn } from "./speaker-turn";
import { Plus } from "lucide-react";

export interface ScriptPanelProps {
  script: PodcastStudioScript;
  onScriptChange?: (script: PodcastStudioScript) => void;
  editable?: boolean;
}

/**
 * The script panel — renders the entire script as per-speaker turn blocks.
 * The container grows to fit its content (no internal scroll). Each block
 * (intro/discussion/outro) is rendered as a section with a heading, and
 * dialogue lines are rendered as SpeakerTurn components (chat/transcript UI).
 */
export function ScriptPanel({
  script,
  onScriptChange,
  editable = true,
}: ScriptPanelProps) {
  const updateLine = React.useCallback(
    (
      blockId: string,
      index: number,
      patch: Partial<PodcastStudioBlock["dialogue"][number]>
    ) => {
      if (!onScriptChange) return;
      onScriptChange({
        ...script,
        blocks: script.blocks.map((b) =>
          b.blockId === blockId
            ? {
                ...b,
                dialogue: b.dialogue.map((line, i) =>
                  i === index ? { ...line, ...patch } : line
                ),
              }
            : b
        ),
      });
    },
    [script, onScriptChange]
  );

  const addLine = React.useCallback(
    (blockId: string) => {
      if (!onScriptChange) return;
      const hostId = script.hosts[0]?.id ?? "";
      onScriptChange({
        ...script,
        blocks: script.blocks.map((b) =>
          b.blockId === blockId
            ? {
                ...b,
                dialogue: [
                  ...b.dialogue,
                  { speakerId: hostId, text: "", sourceIds: [] },
                ],
              }
            : b
        ),
      });
    },
    [script, onScriptChange]
  );

  const removeLine = React.useCallback(
    (blockId: string, index: number) => {
      if (!onScriptChange) return;
      onScriptChange({
        ...script,
        blocks: script.blocks.map((b) =>
          b.blockId === blockId
            ? { ...b, dialogue: b.dialogue.filter((_, i) => i !== index) }
            : b
        ),
      });
    },
    [script, onScriptChange]
  );

  const moveLine = React.useCallback(
    (blockId: string, index: number, direction: -1 | 1) => {
      if (!onScriptChange) return;
      onScriptChange({
        ...script,
        blocks: script.blocks.map((b) => {
          if (b.blockId !== blockId) return b;
          const target = index + direction;
          if (target < 0 || target >= b.dialogue.length) return b;
          const next = [...b.dialogue];
          [next[index], next[target]] = [next[target], next[index]];
          return { ...b, dialogue: next };
        }),
      });
    },
    [script, onScriptChange]
  );

  return (
    <div className="space-y-6">
      {script.blocks.map((block) => {
        const isIntro = block.kind === "intro";
        const isOutro = block.kind === "outro";
        const headingLabel = isIntro
          ? "Opening"
          : isOutro
            ? "Closing"
            : block.title || "Discussion";

        return (
          <section
            key={block.blockId}
            id={`script-block-${block.blockId}`}
            className="scroll-mt-28"
          >
            {/* Block heading */}
            <div className="flex items-center gap-2 mb-3 px-1">
              <span
                className={cn(
                  "h-2 w-2 rounded-full shrink-0",
                  isIntro
                    ? "bg-emerald-500"
                    : isOutro
                      ? "bg-sky-500"
                      : "bg-primary"
                )}
              />
              <h3 className="text-[11px] font-extrabold uppercase tracking-widest text-foreground">
                {headingLabel}
              </h3>
              {!isIntro && !isOutro && block.summary && (
                <span className="text-[10px] text-muted-foreground hidden sm:inline ml-2">
                  {block.summary}
                </span>
              )}
              <span className="ml-auto text-[9px] font-bold text-muted-foreground/50">
                {block.dialogue.length} line{block.dialogue.length === 1 ? "" : "s"}
              </span>
            </div>

            {/* Dialogue turns */}
            <div className="space-y-0.5">
              {block.dialogue.length === 0 && (
                <p className="text-[11px] italic text-muted-foreground/60 px-3 py-4">
                  No dialogue yet.
                </p>
              )}
              {block.dialogue.map((line, i) => {
                const speaker = script.hosts.find((h) => h.id === line.speakerId);
                const isConsecutive =
                  i > 0 && block.dialogue[i - 1].speakerId === line.speakerId;
                return (
                  <SpeakerTurn
                    key={`${block.blockId}-${i}`}
                    line={line}
                    speaker={speaker}
                    isConsecutive={isConsecutive}
                    onTextChange={(text) => updateLine(block.blockId, i, { text })}
                    onSpeakerChange={(speakerId) =>
                      updateLine(block.blockId, i, { speakerId })
                    }
                    onRemove={() => removeLine(block.blockId, i)}
                    onMoveUp={() => moveLine(block.blockId, i, -1)}
                    onMoveDown={() => moveLine(block.blockId, i, 1)}
                    isFirst={i === 0}
                    isLast={i === block.dialogue.length - 1}
                    editable={editable}
                    hosts={script.hosts}
                  />
                );
              })}
            </div>

            {/* Add line button */}
            {editable && (
              <button
                type="button"
                onClick={() => addLine(block.blockId)}
                className="flex items-center gap-1.5 text-[11px] font-bold text-primary hover:text-primary/80 cursor-pointer mt-2 ml-3"
              >
                <Plus className="h-3.5 w-3.5" />
                Add line
              </button>
            )}
          </section>
        );
      })}
    </div>
  );
}
