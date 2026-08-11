"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/query-factory";
import { ApiError } from "@/services/api-client";
import { requestGeneration } from "@/services/generations";
import { createArticle } from "@/services/articles";
import {
  pollGenerationUntilTerminal,
  GenerationTimeoutError,
} from "@/lib/generation-polling";
import type { Article, EditorialPlan, GenerationIntent } from "@/types/articles";
import {
  ARTICLE_GENERATION_PROMPT_VERSION,
  ARTICLE_PLAN_PROMPT_VERSION,
} from "@/types/articles";

export type GenerationPhase =
  | "idle"
  | "creating-draft"
  | "planning"
  | "ideation"
  | "drafting"
  | "done"
  | "failed"
  | "timeout";

export interface GenerationProgress {
  phase: GenerationPhase;
  /** 0..1 overall progress across the two AI calls. */
  progress: number;
  error?: string;
  /** When `phase === "timeout"`, the still-running generation we lost track of. */
  pendingGenerationId?: string;
}

export interface UseArticleGenerationOptions {
  projectId: string;
  collectionId: string;
  tweetIds: string[];
  intent: GenerationIntent;
  brief?: string;
}

export interface UseArticleGenerationResult {
  progress: GenerationProgress;
  plan: EditorialPlan | null;
  article: Article | null;
  /** Runs the planning call; pauses in the `ideation` phase with the plan ready. */
  startPlanning: () => Promise<void>;
  /** Runs the draft call from an (optionally user-edited) plan. */
  continueDraft: (plan: EditorialPlan) => Promise<Article | null>;
  /**
   * Re-attaches to the still-running generation after a `timeout` phase. Safe
   * to call repeatedly — the server dedupes by input fingerprint, so this
   * never spawns a duplicate run.
   */
  resume: () => Promise<void>;
  reset: () => void;
}

const POLL_INTERVAL_MS = 2000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Client-driven two-call article generation (Phase 5):
 *   planning  -> `article-editorial-plan-v1` with `input.intent`
 *   drafting  -> `article.generation.v1` with `input.editorialPlan`
 * The worker completion hook materializes the `articles` row; this hook then
 * refetches it so the editor opens with the canonical draft.
 */
export function useArticleGeneration({
  projectId,
  collectionId,
  tweetIds,
  intent,
  brief,
}: UseArticleGenerationOptions): UseArticleGenerationResult {
  const queryClient = useQueryClient();
  const abortRef = React.useRef<AbortController | null>(null);
  const [progress, setProgress] = React.useState<GenerationProgress>({
    phase: "idle",
    progress: 0,
  });
  const [plan, setPlan] = React.useState<EditorialPlan | null>(null);
  const [article, setArticle] = React.useState<Article | null>(null);
  // Which step timed out, so `resume` can re-attach to the right generation.
  const pendingRef = React.useRef<{
    id: string;
    step: "planning" | "drafting";
    plan?: EditorialPlan;
  } | null>(null);

  const setFailed = React.useCallback((message: string) => {
    pendingRef.current = null;
    setProgress({ phase: "failed", progress: 0, error: message });
  }, []);

  const setTimedOut = React.useCallback((err: GenerationTimeoutError, progressValue: number) => {
    pendingRef.current = { id: err.generationId, step: pendingRef.current?.step ?? "planning" };
    setProgress({
      phase: "timeout",
      progress: progressValue,
      error: err.message,
      pendingGenerationId: err.generationId,
    });
  }, []);

  const ensureDraftRow = React.useCallback(async () => {
    // A draft row may not exist yet (worker hook upserts, but manual flow may
    // start from a blank row too — creating first keeps it deterministic).
    // A pre-existing row (e.g. re-running generation) is fine to continue.
    try {
      await createArticle(projectId);
    } catch (err) {
      if ((err as ApiError)?.code !== "ARTICLE_ALREADY_EXISTS") throw err;
    }
  }, [projectId]);

  const waitForMaterialize = React.useCallback(
    async (generationId: string, controller: AbortController) => {
      // The worker persists `completed` BEFORE the completion hook materializes
      // the article row, so wait until the row points at this generation before
      // loading the editor — otherwise the stale draft loads first.
      let materializeAttempts = 0;
      while (true) {
        if (controller.signal.aborted) throw new DOMException("Aborted", "AbortError");
        await queryClient.invalidateQueries({
          queryKey: queryKeys.articles.detail(projectId),
        });
        const latest = await queryClient.fetchQuery<Article | null>({
          queryKey: queryKeys.articles.detail(projectId),
        });
        if (latest && latest.generationId === generationId) break;
        if (materializeAttempts >= 30) break;
        materializeAttempts += 1;
        await sleep(POLL_INTERVAL_MS);
      }

      // Worker hook materialized the row — refetch it.
      await queryClient.invalidateQueries({
        queryKey: queryKeys.articles.detail(projectId),
      });
      const refetched = await queryClient.fetchQuery({
        queryKey: queryKeys.articles.detail(projectId),
      });
      return refetched as Article | null;
    },
    [projectId, queryClient],
  );

  const draftFromPlan = React.useCallback(
    async (editorialPlan: EditorialPlan) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setProgress({ phase: "drafting", progress: 0.5 });
      const draftReq = await requestGeneration({
        type: "article",
        projectId,
        collectionId,
        promptVersion: ARTICLE_GENERATION_PROMPT_VERSION,
        input: { editorialPlan, tweetIds, brief },
      });
      pendingRef.current = { id: draftReq.generation.id, step: "drafting", plan: editorialPlan };
      await pollGenerationUntilTerminal(
        draftReq.generation.id,
        {
          signal: controller.signal,
          onProgress: (g) =>
            setProgress({
              phase: "drafting",
              progress: 0.5 + (g.status === "processing" ? 0.6 : 0.2) * 0.4,
            }),
        },
      );
      setProgress({ phase: "drafting", progress: 0.95 });

      const updated = await waitForMaterialize(draftReq.generation.id, controller);
      setArticle(updated);
      setProgress({ phase: "done", progress: 1 });
      pendingRef.current = null;
      return updated;
    },
    [projectId, collectionId, tweetIds, brief, waitForMaterialize],
  );

  const startPlanning = React.useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setProgress({ phase: "creating-draft", progress: 0.02 });

    try {
      await ensureDraftRow();
      setProgress({ phase: "planning", progress: 0.1 });

      const planReq = await requestGeneration({
        type: "article",
        projectId,
        collectionId,
        promptVersion: ARTICLE_PLAN_PROMPT_VERSION,
        input: { intent, tweetIds, brief },
      });
      pendingRef.current = { id: planReq.generation.id, step: "planning" };
      const generation = await pollGenerationUntilTerminal(
        planReq.generation.id,
        {
          signal: controller.signal,
          onProgress: (g) =>
            setProgress({
              phase: "planning",
              progress: 0.1 + (g.status === "processing" ? 0.6 : 0.2) * 0.3,
            }),
        },
      );
      const editorialPlan = generation.result as EditorialPlan;
      setPlan(editorialPlan);
      setProgress({ phase: "ideation", progress: 0.45 });
      pendingRef.current = null;
    } catch (err) {
      controller.abort();
      if ((err as { name?: string })?.name === "AbortError") return;
      if (err instanceof GenerationTimeoutError) {
        setTimedOut(err, 0.2);
        return;
      }
      setFailed(err instanceof Error ? err.message : "Article generation failed.");
    }
  }, [ensureDraftRow, projectId, collectionId, intent, tweetIds, brief, setFailed, setTimedOut]);

  const continueDraft = React.useCallback(
    async (editorialPlan: EditorialPlan) => {
      try {
        return await draftFromPlan(editorialPlan);
      } catch (err) {
        if (err instanceof GenerationTimeoutError) {
          setTimedOut(err, 0.5);
          return null;
        }
        const message =
          err instanceof Error && (err as { name?: string }).name !== "AbortError"
            ? err.message
            : "Could not write the article draft.";
        setFailed(message);
        return null;
      }
    },
    [draftFromPlan, setFailed, setTimedOut],
  );

  const resume = React.useCallback(async () => {
    const pending = pendingRef.current;
    if (!pending) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      if (pending.step === "planning") {
        setProgress({ phase: "planning", progress: 0.1 });
        const generation = await pollGenerationUntilTerminal(pending.id, {
          signal: controller.signal,
          onProgress: (g) =>
            setProgress({
              phase: "planning",
              progress: 0.1 + (g.status === "processing" ? 0.6 : 0.2) * 0.3,
            }),
        });
        const editorialPlan = generation.result as EditorialPlan;
        setPlan(editorialPlan);
        setProgress({ phase: "ideation", progress: 0.45 });
        pendingRef.current = null;
      } else {
        setProgress({ phase: "drafting", progress: 0.5 });
        await pollGenerationUntilTerminal(pending.id, {
          signal: controller.signal,
          onProgress: (g) =>
            setProgress({
              phase: "drafting",
              progress: 0.5 + (g.status === "processing" ? 0.6 : 0.2) * 0.4,
            }),
        });
        setProgress({ phase: "drafting", progress: 0.95 });
        const updated = await waitForMaterialize(pending.id, controller);
        setArticle(updated);
        setProgress({ phase: "done", progress: 1 });
        pendingRef.current = null;
      }
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") return;
      if (err instanceof GenerationTimeoutError) {
        setTimedOut(err, pending.step === "planning" ? 0.2 : 0.5);
        return;
      }
      setFailed(err instanceof Error ? err.message : "Article generation failed.");
    }
  }, [waitForMaterialize, setFailed, setTimedOut]);

  const reset = React.useCallback(() => {
    abortRef.current?.abort();
    setArticle(null);
    setPlan(null);
    pendingRef.current = null;
    setProgress({ phase: "idle", progress: 0 });
  }, []);

  React.useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  return { progress, plan, article, startPlanning, continueDraft, resume, reset };
}
