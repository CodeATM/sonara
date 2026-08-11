"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/query-factory";
import { ApiError } from "@/services/api-client";
import { getGeneration, requestGeneration } from "@/services/generations";
import { createArticle } from "@/services/articles";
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
  | "failed";

export interface GenerationProgress {
  phase: GenerationPhase;
  /** 0..1 overall progress across the two AI calls. */
  progress: number;
  error?: string;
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
  reset: () => void;
}

const POLL_INTERVAL_MS = 2000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function pollGeneration(
  id: string,
  onProgress: (progress: number) => void,
  signal: AbortSignal,
): Promise<EditorialPlan> {
  while (true) {
    if (signal.aborted) throw new DOMException("Aborted", "AbortError");
    const generation = await getGeneration(id);
    if (generation.status === "completed") {
      return generation.result as EditorialPlan;
    }
    if (generation.status === "failed" || generation.status === "cancelled") {
      throw new Error(generation.errorMessage || `Generation ${generation.status}.`);
    }
    onProgress(generation.status === "processing" ? 0.6 : 0.2);
    await sleep(POLL_INTERVAL_MS);
  }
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

  const draftFromPlan = React.useCallback(async (editorialPlan: EditorialPlan) => {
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
    await pollGeneration(
      draftReq.generation.id,
      (p) => setProgress({ phase: "drafting", progress: 0.5 + p * 0.4 }),
      controller.signal,
    );
    setProgress({ phase: "drafting", progress: 0.95 });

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
      if (latest && latest.generationId === draftReq.generation.id) break;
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
    const updated = refetched as Article | null;
    setArticle(updated);
    setProgress({ phase: "done", progress: 1 });
    return updated;
  }, [projectId, collectionId, tweetIds, brief, queryClient]);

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
      const editorialPlan = await pollGeneration(
        planReq.generation.id,
        (p) => setProgress({ phase: "planning", progress: 0.1 + p * 0.3 }),
        controller.signal,
      );
      setPlan(editorialPlan);
      setProgress({ phase: "ideation", progress: 0.45 });
    } catch (err) {
      controller.abort();
      if ((err as { name?: string })?.name === "AbortError") return;
      setProgress({
        phase: "failed",
        progress: 0,
        error: err instanceof Error ? err.message : "Article generation failed.",
      });
    }
  }, [ensureDraftRow, projectId, collectionId, intent, tweetIds, brief]);

  const continueDraft = React.useCallback(async (editorialPlan: EditorialPlan) => {
    try {
      return await draftFromPlan(editorialPlan);
    } catch (err) {
      const message =
        err instanceof Error && (err as { name?: string }).name !== "AbortError"
          ? err.message
          : "Could not write the article draft.";
      setProgress({ phase: "failed", progress: 0, error: message });
      return null;
    }
  }, [draftFromPlan]);

  const reset = React.useCallback(() => {
    abortRef.current?.abort();
    setArticle(null);
    setPlan(null);
    setProgress({ phase: "idle", progress: 0 });
  }, []);

  React.useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  return { progress, plan, article, startPlanning, continueDraft, reset };
}
