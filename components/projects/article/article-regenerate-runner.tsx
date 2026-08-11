"use client";

import * as React from "react";
import type { Article } from "@/types/articles";
import type { Project } from "@/types/projects";
import { useArticleRegeneration } from "@/hooks/use-article-regeneration";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, AlertTriangle, Sparkles } from "lucide-react";

/**
 * Dashboard deep-link regeneration (`?regenerate=1`).
 *
 * Delegates to the backend-owned `POST /article/regenerate`, which reuses the
 * stored editorial plan, intent and sources from the current draft's provenance
 * generation and rewrites ONLY the content. The worker completion hook bumps
 * `documentVersion`, so every run is preserved in the article version history.
 * The wizard (`useArticleGeneration`) is NOT used here — its fingerprint
 * deduplication would silently reuse the previous run.
 */
export function ArticleRegenerateRunner({
  project,
  onDone,
}: {
  project: Project;
  onDone: (article: Article) => void;
}) {
  const { state, regenerate } = useArticleRegeneration(project.publicId);
  const onDoneRef = React.useRef(onDone);
  onDoneRef.current = onDone;

  const startedRef = React.useRef(false);
  React.useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    void regenerate();
  }, [regenerate]);

  // Surface the freshly-materialized article to the parent exactly once.
  const doneRef = React.useRef(false);
  React.useEffect(() => {
    if (state.kind === "failed") {
      doneRef.current = false;
      return;
    }
    if (state.kind !== "done" || !state.article || doneRef.current) return;
    doneRef.current = true;
    onDoneRef.current(state.article);
  }, [state]);

  const retry = React.useCallback(() => {
    doneRef.current = false;
    void regenerate();
  }, [regenerate]);

  const isRunning = state.kind === "running";
  const isFailed = state.kind === "failed";

  return (
    <div className="flex-1 w-full flex items-center justify-center p-6 bg-background">
      <Card className="max-w-md w-full border-border/15 bg-card/65 shadow-xl backdrop-blur-md">
        <CardContent className="p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center animate-pulse">
              {isFailed ? (
                <AlertTriangle className="h-7 w-7" />
              ) : (
                <Sparkles className="h-7 w-7" />
              )}
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold tracking-widest text-primary uppercase">
                Sonara AI Pipeline
              </span>
              <h2 className="text-xl font-bold text-foreground">
                {isFailed ? "Regeneration Failed" : "Regenerating Article"}
              </h2>
              <p className="text-xs text-muted-foreground max-w-xs mt-1">
                {isFailed
                  ? "We couldn't rewrite the article. Please try again."
                  : "Reusing your saved plan, outline and sources — rewriting only the content. Your previous draft stays in version history."}
              </p>
            </div>
          </div>

          {isRunning && (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-6 w-6 text-primary animate-spin" />
              <p className="text-center text-[11px] text-muted-foreground font-semibold">
                Polling the generation worker...
              </p>
            </div>
          )}

          {isFailed && state.message && (
            <div className="flex flex-col items-center gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2 max-w-full">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span className="break-words">{state.message}</span>
              </div>
              <Button
                size="sm"
                onClick={retry}
                className="h-9 font-semibold text-xs bg-primary text-primary-foreground hover:bg-primary/95 rounded-lg cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Try Again
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
