"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { PodcastStudioBlock, PodcastStudioScript } from "@/types/podcast-studio";

export interface SpeakerTurnProps {
  line: PodcastStudioBlock["dialogue"][number];
  speaker?: PodcastStudioScript["hosts"][number];
  isConsecutive?: boolean;
  onTextChange?: (text: string) => void;
  onSpeakerChange?: (speakerId: string) => void;
  onRemove?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
  editable?: boolean;
  hosts: PodcastStudioScript["hosts"];
}

/**
 * A single speaker turn in the script — renders like a chat/transcript UI.
 * Each turn shows the speaker's name/avatar, the dialogue text, and optional
 * controls. The text area auto-grows with content (no internal scroll).
 */
export function SpeakerTurn({
  line,
  speaker,
  isConsecutive = false,
  onTextChange,
  onSpeakerChange,
  onRemove,
  onMoveUp,
  onMoveDown,
  isFirst = false,
  isLast = false,
  editable = true,
  hosts,
}: SpeakerTurnProps) {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea on content change
  React.useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [line.text]);

  const speakerInitial = speaker?.name?.charAt(0)?.toUpperCase() ?? "?";
  const speakerName = speaker?.name ?? line.speakerId;

  return (
    <div
      className={cn(
        "group flex gap-3 py-2 px-3 rounded-xl transition-colors duration-200",
        !isConsecutive && "mt-3",
        isConsecutive && "mt-0.5",
        "hover:bg-secondary/20"
      )}
    >
      {/* Speaker avatar */}
      <div className="flex-shrink-0 pt-1">
        <div
          className={cn(
            "h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold",
            "bg-primary/15 text-primary border border-primary/20"
          )}
        >
          {speakerInitial}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 space-y-1">
        {/* Speaker name + controls */}
        <div className="flex items-center gap-2">
          {editable && hosts.length > 0 ? (
            <select
              value={line.speakerId}
              onChange={(e) => onSpeakerChange?.(e.target.value)}
              className="h-6 text-[11px] font-bold bg-transparent border-none text-primary outline-none cursor-pointer hover:text-primary/80 px-0 py-0"
            >
              {hosts.map((host) => (
                <option key={host.id} value={host.id}>
                  {host.name}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-[11px] font-bold text-primary">{speakerName}</span>
          )}

          {/* Inline controls (visible on hover) */}
          {editable && (
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <button
                type="button"
                onClick={onMoveUp}
                disabled={isFirst}
                className="h-5 w-5 text-[9px] font-extrabold text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                title="Move up"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={onMoveDown}
                disabled={isLast}
                className="h-5 w-5 text-[9px] font-extrabold text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                title="Move down"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={onRemove}
                className="h-5 w-5 text-muted-foreground hover:text-destructive cursor-pointer"
                title="Remove"
              >
                ×
              </button>
            </div>
          )}
        </div>

        {/* Dialogue text — auto-growing textarea */}
        {editable ? (
          <textarea
            ref={textareaRef}
            value={line.text}
            onChange={(e) => onTextChange?.(e.target.value)}
            className={cn(
              "w-full bg-transparent text-sm leading-relaxed text-foreground outline-none resize-none",
              "placeholder:text-muted-foreground/40 min-h-[24px]"
            )}
            placeholder="What the host says…"
            rows={1}
          />
        ) : (
          <p className="text-sm leading-relaxed text-foreground">
            {line.text || <span className="italic text-muted-foreground/60">Empty line</span>}
          </p>
        )}

        {/* Source citations */}
        {(line.sourceIds?.length ?? 0) > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {line.sourceIds.map((sourceId) => (
              <span
                key={sourceId}
                className="inline-flex items-center px-1.5 py-0.5 text-[9px] font-bold text-primary bg-primary/10 border border-primary/15 rounded"
              >
                {sourceId}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
