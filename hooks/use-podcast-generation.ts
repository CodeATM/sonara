"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/query-factory";
import { requestGeneration } from "@/services/generations";
import { materializePodcastScript } from "@/services/podcast-scripts";
import {
  pollGenerationUntilTerminal,
  GenerationTimeoutError,
} from "@/lib/generation-polling";
import type { PodcastScriptPlan, PodcastScriptResource } from "@/types/podcast-scripts";
import { PODCAST_PLAN_PROMPT_VERSION, PODCAST_SCRIPT_PROMPT_VERSION } from "@/types/podcast-scripts";
import type { PodcastConfig } from "@/types/podcast-scripts";

export type PodcastGenerationPhase =
  | "idle"
  | "planning"
  | "planning-done"
  | "scripting"
  | "done"
  | "failed"
  | "timeout";

export interface PodcastGenerationProgress {
  phase: PodcastGenerationPhase;
  /** 0..1 overall progress across the two AI calls. */
  progress: number;
  error?: string;
  /** When `phase === "timeout"`, the still-running generation we lost track of. */
  pendingGenerationId?: string;
}

export interface UsePodcastGenerationOptions {
  projectId: string;
  collectionId: string;
  tweetIds: string[];
  config: PodcastConfig;
  brief?: string;
}

export interface UsePodcastGenerationResult {
  progress: PodcastGenerationProgress;
  script: PodcastScriptResource | null;
  start: () => Promise<void>;
  /**
   * Re-attaches to the still-running generation after a `timeout` phase. Safe
   * to call repeatedly — the server dedupes by input fingerprint, so this
   * never spawns a duplicate run.
   */
  resume: () => Promise<void>;
  reset: () => void;
}

/**
 * Client-driven two-call podcast generation:
 *   planning  -> `podcast.plan.v1` with `input.podcastConfig`
 *   scripting -> `podcast.script.v1` with `input.podcastConfig + input.podcastPlan`
 * The worker completion hook materializes the `podcast_scripts` row; this hook
 * then refetches it so the editor opens with the canonical script.
 */
export function usePodcastGeneration({
  projectId,
  collectionId,
  tweetIds,
  config,
  brief,
}: UsePodcastGenerationOptions): UsePodcastGenerationResult {
  const queryClient = useQueryClient();
  const abortRef = React.useRef<AbortController | null>(null);
  const [progress, setProgress] = React.useState<PodcastGenerationProgress>({
    phase: "idle",
    progress: 0,
  });
  const [script, setScript] = React.useState<PodcastScriptResource | null>(null);
  // Which step timed out, so `resume` can re-attach to the right generation.
  const pendingRef = React.useRef<{
    id: string;
    step: "planning" | "scripting";
    plan?: PodcastScriptPlan | null;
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

  /**
   * The worker's `onCompleted` hook materializes the podcast_scripts row AFTER
   * marking the generation as `completed`. A single fetch right after polling
   * finishes can race and miss it. This helper retries a few times with short
   * delays so the row has time to appear. If retries are exhausted (orphaned
   * generation from before the table existed), it calls the materialize
   * endpoint to re-run the completion hook server-side.
   */
  const fetchScriptWithRetry = React.useCallback(
    async (maxAttempts = 5, delayMs = 500): Promise<PodcastScriptResource | null> => {
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        await queryClient.invalidateQueries({
          queryKey: queryKeys.podcastScripts.detail(projectId),
        });
        const refetched = await queryClient.fetchQuery({
          queryKey: queryKeys.podcastScripts.detail(projectId),
        });
        if (refetched) return refetched as PodcastScriptResource;
        if (attempt < maxAttempts - 1) {
          await new Promise((r) => setTimeout(r, delayMs));
        }
      }
      try {
        const materialized = await materializePodcastScript(projectId);
        await queryClient.invalidateQueries({
          queryKey: queryKeys.podcastScripts.detail(projectId),
        });
        return materialized;
      } catch {
        return null;
      }
    },
    [projectId, queryClient],
  );

  const start = React.useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setProgress({ phase: "planning", progress: 0.05 });

    try {
      // 1. Planning call — produces the episode blueprint.
      const planReq = await requestGeneration({
        type: "podcast",
        projectId,
        collectionId,
        promptVersion: PODCAST_PLAN_PROMPT_VERSION,
        input: { podcastConfig: config, tweetIds, brief },
      });
      pendingRef.current = { id: planReq.generation.id, step: "planning" };
      const planGeneration = await pollGenerationUntilTerminal(
        planReq.generation.id,
        {
          signal: controller.signal,
          onProgress: (g) =>
            setProgress({
              phase: "planning",
              progress: 0.05 + (g.status === "processing" ? 0.6 : 0.2) * 0.35,
            }),
        },
      );
      const plan = planGeneration.result as unknown as PodcastScriptPlan | null;
      pendingRef.current = { id: planReq.generation.id, step: "scripting", plan };
      setProgress({ phase: "planning-done", progress: 0.45 });

      // 2. Script call — grounded on the plan + the same config.
      const scriptReq = await requestGeneration({
        type: "podcast",
        projectId,
        collectionId,
        promptVersion: PODCAST_SCRIPT_PROMPT_VERSION,
        input: { podcastConfig: config, podcastPlan: plan ?? undefined, tweetIds, brief },
      });
      pendingRef.current = { id: scriptReq.generation.id, step: "scripting", plan };
      await pollGenerationUntilTerminal(
        scriptReq.generation.id,
        {
          signal: controller.signal,
          onProgress: (g) =>
            setProgress({
              phase: "scripting",
              progress: 0.5 + (g.status === "processing" ? 0.6 : 0.2) * 0.4,
            }),
        },
      );
      setProgress({ phase: "scripting", progress: 0.95 });

      // 3. Worker hook materialized the row — refetch with retries.
      const scriptResult = await fetchScriptWithRetry();
      setScript(scriptResult);
      setProgress({ phase: "done", progress: 1 });
      pendingRef.current = null;
    } catch (err) {
      controller.abort();
      if ((err as { name?: string })?.name === "AbortError") return;
      if (err instanceof GenerationTimeoutError) {
        setTimedOut(err, 0.2);
        return;
      }
      setFailed(err instanceof Error ? err.message : "Podcast generation failed.");
    }
  }, [projectId, collectionId, tweetIds, config, brief, queryClient, setFailed, setTimedOut, fetchScriptWithRetry]);

  const resume = React.useCallback(async () => {
    const pending = pendingRef.current;
    if (!pending) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      if (pending.step === "planning") {
        setProgress({ phase: "planning", progress: 0.05 });
        const planGeneration = await pollGenerationUntilTerminal(pending.id, {
          signal: controller.signal,
          onProgress: (g) =>
            setProgress({
              phase: "planning",
              progress: 0.05 + (g.status === "processing" ? 0.6 : 0.2) * 0.35,
            }),
        });
        const plan = planGeneration.result as unknown as PodcastScriptPlan | null;
        pendingRef.current = { id: pending.id, step: "scripting", plan };
        setProgress({ phase: "planning-done", progress: 0.45 });

        const scriptReq = await requestGeneration({
          type: "podcast",
          projectId,
          collectionId,
          promptVersion: PODCAST_SCRIPT_PROMPT_VERSION,
          input: { podcastConfig: config, podcastPlan: plan ?? undefined, tweetIds, brief },
        });
        pendingRef.current = { id: scriptReq.generation.id, step: "scripting", plan };
        await pollGenerationUntilTerminal(scriptReq.generation.id, {
          signal: controller.signal,
          onProgress: (g) =>
            setProgress({
              phase: "scripting",
              progress: 0.5 + (g.status === "processing" ? 0.6 : 0.2) * 0.4,
            }),
        });
      } else {
        setProgress({ phase: "scripting", progress: 0.5 });
        await pollGenerationUntilTerminal(pending.id, {
          signal: controller.signal,
          onProgress: (g) =>
            setProgress({
              phase: "scripting",
              progress: 0.5 + (g.status === "processing" ? 0.6 : 0.2) * 0.4,
            }),
        });
      }

      setProgress({ phase: "scripting", progress: 0.95 });
      const scriptResult = await fetchScriptWithRetry();
      setScript(scriptResult);
      setProgress({ phase: "done", progress: 1 });
      pendingRef.current = null;
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") return;
      if (err instanceof GenerationTimeoutError) {
        setTimedOut(err, pending.step === "planning" ? 0.2 : 0.5);
        return;
      }
      setFailed(err instanceof Error ? err.message : "Podcast generation failed.");
    }
  }, [projectId, collectionId, tweetIds, config, brief, queryClient, setFailed, setTimedOut, fetchScriptWithRetry]);

  const reset = React.useCallback(() => {
    abortRef.current?.abort();
    setScript(null);
    pendingRef.current = null;
    setProgress({ phase: "idle", progress: 0 });
  }, []);

  React.useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  return { progress, script, start, resume, reset };
}
