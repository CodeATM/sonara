"use client";

import * as React from "react";
import type { PodcastStudioResource } from "@/types/podcast-studio";
import type { PodcastQualityIssue } from "@/types/podcast-scripts";
import { useValidatePodcastScript, useRegeneratePodcastScript } from "@/hooks/use-podcast-script";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/query-factory";
import { pollGenerationUntilTerminal, GenerationTimeoutError } from "@/lib/generation-polling";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatSeconds } from "@/lib/podcast/studio-metrics";
import { Loader2, ShieldAlert, ShieldCheck, Sparkles, AlertTriangle, Check } from "lucide-react";

export interface PodcastStudioReviewPanelProps {
  script: PodcastStudioResource;
  /** Called after a successful validate/regenerate so the parent can reload. */
  onValidated?: () => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  STRUCTURE: "Structure",
  CONFIGURATION: "Configuration",
  CONTENT: "Content",
  LENGTH: "Length",
  DIALOGUE: "Dialogue",
};

function issueVariant(issue: PodcastQualityIssue): string {
  switch (issue.severity) {
    case "error":
      return "bg-destructive/10 text-destructive border-destructive/20";
    case "warning":
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25";
    default:
      return "bg-muted text-muted-foreground border-border/20";
  }
}

type RegenerateScope = "episode" | "block" | "duration";

/**
 * Deterministic quality review + scoped regeneration for the v2 studio script.
 * Mirrors the v1 `PodcastReviewPanel`: the report is stored (never AI-called
 * here); regeneration goes through the backend with an explicit scope (whole
 * episode / a single block / the duration pass).
 */
export function PodcastStudioReviewPanel({ script, onValidated }: PodcastStudioReviewPanelProps) {
  const queryClient = useQueryClient();
  const validateMutation = useValidatePodcastScript(script.projectId);
  const regenerateMutation = useRegeneratePodcastScript();
  const [regenerating, setRegenerating] = React.useState(false);
  const [regenerateError, setRegenerateError] = React.useState<string | null>(null);
  const [scope, setScope] = React.useState<RegenerateScope>("episode");
  const [blockId, setBlockId] = React.useState<string>(script.content?.blocks[0]?.blockId ?? "");
  const [brief, setBrief] = React.useState("");
  const [timeoutInfo, setTimeoutInfo] = React.useState<{
    generationId: string;
    message: string;
  } | null>(null);
  const abortRef = React.useRef<AbortController | null>(null);
  const onValidatedRef = React.useRef(onValidated);
  onValidatedRef.current = onValidated;

  const report = script.validationReport;
  const blocks = script.content?.blocks ?? [];
  const hosts = script.content?.hosts ?? [];

  const handleValidate = async () => {
    await validateMutation.mutateAsync();
    onValidatedRef.current?.();
  };

  const runRegeneratePoll = React.useCallback(async (generationId: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      setRegenerating(true);
      setRegenerateError(null);
      await pollGenerationUntilTerminal(generationId, {
        signal: controller.signal,
        onProgress: () => undefined,
      });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.podcastScripts.detail(script.projectId),
      });
      setTimeoutInfo(null);
      onValidatedRef.current?.();
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") return;
      if (err instanceof GenerationTimeoutError) {
        setTimeoutInfo({ generationId, message: err.message });
        return;
      }
      setRegenerateError(err instanceof Error ? err.message : "Regeneration failed.");
    } finally {
      setRegenerating(false);
    }
  }, [queryClient, script.projectId]);

  const handleRegenerate = async () => {
    try {
      setRegenerating(true);
      setRegenerateError(null);
      const result = await regenerateMutation.mutateAsync({
        projectId: script.projectId,
        brief: brief.trim() ? brief.trim() : undefined,
        scope: scope === "episode" ? { type: "episode" } : scope === "block"
          ? { type: "block", blockId }
          : { type: "duration" },
      });
      if (result.reused) {
        await queryClient.invalidateQueries({
          queryKey: queryKeys.podcastScripts.detail(script.projectId),
        });
        onValidatedRef.current?.();
        return;
      }
      await runRegeneratePoll(result.generation.id);
    } finally {
      setRegenerating(false);
    }
  };

  const handleKeepChecking = () => {
    if (timeoutInfo) void runRegeneratePoll(timeoutInfo.generationId);
  };

  const handleCancelRegeneration = () => {
    abortRef.current?.abort();
    setTimeoutInfo(null);
    setRegenerating(false);
  };

  const errorCount = report?.counts.error ?? 0;
  const warningCount = report?.counts.warning ?? 0;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between border-b border-border/10 p-3 bg-secondary/10 shrink-0">
        <span className="text-[10px] font-bold tracking-wider text-foreground uppercase">
          Studio Review
        </span>
        {report ? (
          report.status === "ready" ? (
            <ShieldCheck className="h-4 w-4 text-success" />
          ) : (
            <ShieldAlert className="h-4 w-4 text-amber-500" />
          )
        ) : (
          <Sparkles className="h-4 w-4 text-muted-foreground" />
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Readiness summary */}
        <div
          className={cn(
            "rounded-xl border p-3.5 text-xs space-y-1.5",
            !report
              ? "bg-muted/40 border-border/15"
              : report.status === "ready"
                ? "bg-success/10 border-success/25"
                : report.status === "warning"
                  ? "bg-amber-500/10 border-amber-500/25"
                  : "bg-destructive/10 border-destructive/25",
          )}
        >
          {!report ? (
            <>
              <p className="font-bold text-foreground flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" /> Not reviewed yet
              </p>
              <p className="text-muted-foreground">
                Run a deterministic quality pass to check structure, length, sources and dialogue.
              </p>
            </>
          ) : (
            <>
              <p className="font-bold text-foreground flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" />
                {report.status === "ready"
                  ? "Ready to produce"
                  : report.status === "warning"
                    ? "Ready with warnings"
                    : "Not ready"}
              </p>
              <p className="text-muted-foreground">
                {errorCount} error{errorCount === 1 ? "" : "s"}, {warningCount} warning
                {warningCount === 1 ? "" : "s"} &bull; {report.wordCount} words
              </p>
              {report.actualTotalSeconds > 0 && (
                <p className="text-muted-foreground/80">
                  {formatSeconds(report.actualTotalSeconds)} total &bull;{" "}
                  {formatSeconds(report.spokenSeconds)} spoken &bull;{" "}
                  {formatSeconds(report.breakSeconds)} breaks &bull; target{" "}
                  {formatSeconds(report.targetTotalSeconds)}
                </p>
              )}
              <p className="text-[10px] text-muted-foreground/70">
                Validated at{" "}
                {new Date(report.validatedAt).toLocaleString(undefined, {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </>
          )}
        </div>

        {/* Issues grouped by category */}
        {report && report.issues.length > 0 ? (
          (["STRUCTURE", "CONFIGURATION", "CONTENT", "LENGTH", "DIALOGUE"] as const).map(
            (category) => {
              const issues = report.issues.filter((issue) => issue.category === category);
              if (issues.length === 0) return null;
              return (
                <div key={category} className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {CATEGORY_LABELS[category]}
                  </span>
                  <div className="space-y-1.5">
                    {issues.map((issue, i) => (
                      <div
                        key={`${issue.id}-${i}`}
                        className={cn(
                          "rounded-lg border px-2.5 py-2 text-[11px] leading-relaxed",
                          issueVariant(issue),
                        )}
                      >
                        <span className="font-bold">{issue.id}</span>
                        {issue.location && (
                          <span className="block font-mono text-[9px] opacity-70">{issue.location}</span>
                        )}
                        <span className="block mt-0.5">{issue.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            },
          )
        ) : report ? (
          <div className="rounded-xl border border-success/25 bg-success/10 px-3 py-2.5 text-[11px] font-semibold text-success flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5" /> No issues found
          </div>
        ) : null}
      </div>

      {/* Actions */}
      <div className="border-t border-border/10 p-3 space-y-2 shrink-0">
        {/* Scope selector */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-secondary/20 rounded-lg">
          {(["episode", "block", "duration"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setScope(option)}
              className={cn(
                "py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all cursor-pointer",
                scope === option
                  ? "bg-card text-foreground border border-border/20 shadow-2xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option}
            </button>
          ))}
        </div>

        {scope === "block" && blocks.length > 0 && (
          <select
            value={blockId}
            onChange={(e) => setBlockId(e.target.value)}
            className="w-full h-8 text-xs font-semibold bg-secondary/20 border border-border/30 rounded-lg px-2 text-foreground"
          >
            {blocks.map((block) => (
              <option key={block.blockId} value={block.blockId}>
                {block.title || block.blockId}
              </option>
            ))}
          </select>
        )}

        <textarea
          value={brief}
          onChange={(e) => setBrief(e.target.value)}
          placeholder={scope === "duration" ? "Duration direction (optional)..." : "Regeneration direction (optional)..."}
          rows={2}
          className="w-full text-xs bg-secondary/20 border border-border/30 rounded-lg px-2.5 py-2 text-foreground placeholder:text-muted-foreground/60 resize-none"
        />

        <Button
          size="sm"
          variant="outline"
          onClick={handleValidate}
          disabled={validateMutation.isPending}
          className="w-full h-9 font-semibold text-xs border-border/40 text-foreground hover:bg-secondary/40 rounded-lg gap-1.5 cursor-pointer"
        >
          {validateMutation.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
          )}
          Validate Script
        </Button>
        <Button
          size="sm"
          onClick={handleRegenerate}
          disabled={regenerateMutation.isPending || regenerating || (scope === "block" && !blockId)}
          className="w-full h-9 font-semibold text-xs bg-primary text-primary-foreground hover:bg-primary/95 rounded-lg gap-1.5 cursor-pointer"
        >
          {(regenerateMutation.isPending || regenerating) ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 fill-current" />
          )}
          {regenerating
            ? "Regenerating..."
            : scope === "block"
              ? "Regenerate Block"
              : scope === "duration"
                ? "Retune Duration"
                : "Regenerate Episode"}
        </Button>
        {scope === "episode" && hosts.length === 0 && (
          <p className="text-[10px] text-muted-foreground/70 text-center">
            Episode regeneration reuses the stored config snapshot.
          </p>
        )}
        {regenerateMutation.isError && (
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-2.5 py-1.5">
            <AlertTriangle className="h-3 w-3 shrink-0" />
            <span className="break-words">
              {(regenerateMutation.error as Error).message || "Regeneration failed"}
            </span>
          </div>
        )}
        {regenerateError && (
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-2.5 py-1.5">
            <AlertTriangle className="h-3 w-3 shrink-0" />
            <span className="break-words">{regenerateError}</span>
          </div>
        )}
        {timeoutInfo && (
          <div className="flex flex-col gap-2 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-2">
            <p className="flex items-start gap-1.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
              <AlertTriangle className="h-3 w-3 shrink-0 mt-0.5" />
              <span className="break-words">{timeoutInfo.message}</span>
            </p>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleKeepChecking}
                className="h-8 flex-1 font-semibold text-[11px] border-border/40 text-foreground hover:bg-secondary/40 rounded-lg cursor-pointer"
              >
                <Loader2 className={cn("h-3.5 w-3.5", regenerating && "animate-spin")} />
                Keep checking
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleCancelRegeneration}
                className="h-8 font-semibold text-[11px] text-muted-foreground hover:text-foreground hover:bg-secondary/40 rounded-lg cursor-pointer"
              >
                Leave running
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
