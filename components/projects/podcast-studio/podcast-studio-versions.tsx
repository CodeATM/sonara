"use client";

import * as React from "react";
import { usePodcastScriptVersions } from "@/hooks/use-podcast-script";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { History, Eye, BookmarkCheck, FileText, Clock } from "lucide-react";
import type { PodcastStudioScript, PodcastStudioVersion } from "@/types/podcast-studio";

export interface PodcastStudioVersionsProps {
  projectId: string;
  /** Live documentVersion of the current row — shown for the current version. */
  currentDocumentVersion?: number | null;
  /** View a version's script in the read-only viewer. */
  onViewVersion: (script: PodcastStudioScript) => void;
  /** Persist a version's script as the current script (bumps documentVersion). */
  onSaveAsCurrent: (script: PodcastStudioScript) => void;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Versions rail — every completed `podcast.script.v2` run for the project,
 * newest first (backend-owned history). The newest entry is the current
 * script; older entries can be viewed or restored as the current script.
 * Entries produced by an explicit regeneration carry the "Regenerate" label.
 */
export function PodcastStudioVersions({
  projectId,
  currentDocumentVersion,
  onViewVersion,
  onSaveAsCurrent,
}: PodcastStudioVersionsProps) {
  const { data, isLoading, isError } = usePodcastScriptVersions(projectId);

  const versions = data?.versions ?? [];

  return (
    <div className="p-4 space-y-4 font-sans select-none">
      <div className="flex items-center justify-between border-b border-border/10 pb-2">
        <span className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <History className="h-3 w-3" />
          Version History
        </span>
      </div>

      {isLoading && (
        <p className="text-xs text-muted-foreground py-6 text-center italic">Loading versions…</p>
      )}
      {isError && (
        <p className="text-xs text-destructive py-6 text-center italic">Could not load versions.</p>
      )}

      {!isLoading && !isError && versions.length === 0 && (
        <p className="text-xs text-muted-foreground py-6 text-center italic">
          No generated versions yet. Run the studio pipeline to create the first script.
        </p>
      )}

      <div className="space-y-3">
        {versions.map((version) => (
          <VersionCard
            key={version.id}
            version={version}
            currentDocumentVersion={currentDocumentVersion}
            onView={onViewVersion}
            onSaveAsCurrent={onSaveAsCurrent}
          />
        ))}
      </div>
    </div>
  );
}

function VersionCard({
  version,
  currentDocumentVersion,
  onView,
  onSaveAsCurrent,
}: {
  version: PodcastStudioVersion;
  currentDocumentVersion?: number | null;
  onView: (script: PodcastStudioScript) => void;
  onSaveAsCurrent: (script: PodcastStudioScript) => void;
}) {
  const canRestore = !version.isCurrent && Boolean(version.result);

  return (
    <div
      className={cn(
        "p-3.5 rounded-xl border transition-all duration-200",
        version.isCurrent
          ? "border-primary/30 bg-primary/[0.04]"
          : "border-border/15 bg-card/60 hover:border-border/30",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={cn(
              "h-6 w-6 rounded-md flex items-center justify-center shrink-0",
              version.isCurrent ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground",
            )}
          >
            <FileText className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="font-bold text-xs text-foreground truncate">
              {version.title || "Untitled episode"}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatDate(version.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {version.isCurrent && (
            <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-primary/30 text-primary">
              Current
            </Badge>
          )}
          {version.isRegeneration && !version.isCurrent && (
            <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-border/30 text-muted-foreground">
              Regenerate
            </Badge>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 mt-2.5 text-[10px] font-semibold text-muted-foreground">
        <span className="flex items-center gap-1">
          <FileText className="h-3 w-3" />
          {version.wordCount.toLocaleString()} words
        </span>
        {version.isCurrent && currentDocumentVersion != null && (
          <span className="flex items-center gap-1">
            <History className="h-3 w-3" />
            v{currentDocumentVersion}
          </span>
        )}
      </div>

      {version.brief && (
        <p className="mt-2 text-[10px] text-muted-foreground/80 italic line-clamp-2">
          “{version.brief}”
        </p>
      )}

      {canRestore && version.result && (
        <div className="flex items-center gap-1.5 mt-3 pt-2.5 border-t border-border/5">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onView(version.result!)}
            className="h-6.5 text-[10px] px-2 font-bold text-foreground hover:bg-secondary/40 rounded gap-0.5 cursor-pointer flex-1"
            title="Preview this version"
          >
            <Eye className="h-3 w-3" />
            View
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onSaveAsCurrent(version.result!)}
            className="h-6.5 text-[10px] px-2 font-bold text-primary hover:bg-primary/5 rounded border border-transparent hover:border-primary/20 gap-0.5 cursor-pointer flex-1"
            title="Save this version as the current script"
          >
            <BookmarkCheck className="h-3 w-3" />
            Save as Current
          </Button>
        </div>
      )}
    </div>
  );
}
