"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/services/query-factory";
import { listArticleVersions } from "@/services/articles";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { History, RefreshCw, Eye, BookmarkCheck, FileText, Clock } from "lucide-react";
import type { ArticleDraft, ArticleVersion } from "@/types/articles";

export interface ArticleVersionsProps {
  projectId: string;
  /** The current draft row (for the "current" badge + save conflicts). */
  currentDocumentVersion?: number | null;
  /** Live word count of the editor draft — overrides the stored snapshot on
   *  the current version so it always reflects the latest save. */
  currentWordCount?: number;
  /** Live `updatedAt` of the current draft row — shown for the current version. */
  currentUpdatedAt?: string;
  /** Load a version's draft into the editor (View / restore). */
  onViewVersion: (draft: ArticleDraft) => void;
  /** Persist a version's draft as the current draft. */
  onSaveAsCurrent: (draft: ArticleDraft) => void;
  /** Trigger backend regeneration from stored plan + intent. */
  onRegenerate?: (brief?: string) => void;
  /** True while a regeneration run is in flight. */
  regenerating?: boolean;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Versions rail — the article's full version history.
 *
 * Each entry is one completed `article.generation.v1` run (server-owned
 * history). The newest entry is the current draft; older ones can be viewed or
 * saved as the current draft. Entries produced by an explicit regenerate carry
 * the "Regenerate" label.
 */
export function ArticleVersions({
  projectId,
  currentDocumentVersion,
  currentWordCount,
  currentUpdatedAt,
  onViewVersion,
  onSaveAsCurrent,
  onRegenerate,
  regenerating = false,
}: ArticleVersionsProps) {
  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.articles.versions(projectId),
    queryFn: () => listArticleVersions(projectId),
  });

  const versions = data?.versions ?? [];

  return (
    <div className="p-4 space-y-4 font-sans select-none">
      <div className="flex items-center justify-between border-b border-border/10 pb-2">
        <span className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <History className="h-3 w-3" />
          Version History
        </span>
        {onRegenerate && (
          <Button
            size="sm"
            variant="ghost"
            disabled={regenerating}
            onClick={() => onRegenerate()}
            className="h-6.5 text-[10px] px-2 font-bold text-primary hover:bg-primary/5 rounded border border-transparent hover:border-primary/20 gap-0.5 cursor-pointer"
            title="Regenerate from stored plan + intent"
          >
            <RefreshCw className={cn("h-3 w-3 stroke-[2.5]", regenerating && "animate-spin")} />
            {regenerating ? "Regenerating…" : "Regenerate"}
          </Button>
        )}
      </div>

      {isLoading && (
        <p className="text-xs text-muted-foreground py-6 text-center italic">Loading versions…</p>
      )}
      {isError && (
        <p className="text-xs text-destructive py-6 text-center italic">Could not load versions.</p>
      )}

      {!isLoading && !isError && versions.length === 0 && (
        <p className="text-xs text-muted-foreground py-6 text-center italic">
          No generated versions yet. Run the generation pipeline to create the first version.
        </p>
      )}

      <div className="space-y-3">
        {versions.map((version) => (
          <VersionCard
            key={version.id}
            version={version}
            currentDocumentVersion={currentDocumentVersion}
            currentWordCount={currentWordCount}
            currentUpdatedAt={currentUpdatedAt}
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
  currentWordCount,
  currentUpdatedAt,
  onView,
  onSaveAsCurrent,
}: {
  version: ArticleVersion;
  currentDocumentVersion?: number | null;
  currentWordCount?: number;
  currentUpdatedAt?: string;
  onView: (draft: ArticleDraft) => void;
  onSaveAsCurrent: (draft: ArticleDraft) => void;
}) {
  const canRestore = !version.isCurrent && Boolean(version.result);
  // The current version mirrors the live draft so word count + save time stay
  // accurate immediately after saving new content.
  const wordCount = version.isCurrent && currentWordCount != null ? currentWordCount : version.wordCount;
  const savedAt = version.isCurrent && currentUpdatedAt ? currentUpdatedAt : version.createdAt;

  return (
    <div
      className={cn(
        "p-3.5 rounded-xl border transition-all duration-200",
        version.isCurrent
          ? "border-primary/30 bg-primary/[0.04]"
          : "border-border/15 bg-card/60 hover:border-border/30"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={cn(
              "h-6 w-6 rounded-md flex items-center justify-center shrink-0",
              version.isCurrent
                ? "bg-primary/15 text-primary"
                : "bg-secondary text-muted-foreground"
            )}
          >
            <FileText className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="font-bold text-xs text-foreground truncate">
              {version.title || "Untitled article"}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatDate(savedAt)}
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
          {wordCount.toLocaleString()} words
        </span>
        {version.isCurrent && currentDocumentVersion != null && (
          <span className="flex items-center gap-1">
            <History className="h-3 w-3" />
            v{currentDocumentVersion}
          </span>
        )}
      </div>

      {canRestore && version.result && (
        <div className="flex items-center gap-1.5 mt-3 pt-2.5 border-t border-border/5">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onView(version.result!)}
            className="h-6.5 text-[10px] px-2 font-bold text-foreground hover:bg-secondary/40 rounded gap-0.5 cursor-pointer flex-1"
            title="Load this version into the editor"
          >
            <Eye className="h-3 w-3" />
            View
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onSaveAsCurrent(version.result!)}
            className="h-6.5 text-[10px] px-2 font-bold text-primary hover:bg-primary/5 rounded border border-transparent hover:border-primary/20 gap-0.5 cursor-pointer flex-1"
            title="Save this version as the current article"
          >
            <BookmarkCheck className="h-3 w-3" />
            Save as Current
          </Button>
        </div>
      )}
    </div>
  );
}