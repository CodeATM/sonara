"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/query-factory";
import { getGeneration, requestGeneration } from "@/services/generations";
import type { Generation } from "@/types/articles";
import type { PodcastScriptPlan, PodcastScriptResource } from "@/types/podcast-scripts";
import { PODCAST_PLAN_PROMPT_VERSION, PODCAST_SCRIPT_PROMPT_VERSION } from "@/types/podcast-scripts";
import type { PodcastConfig } from "@/types/podcast-scripts";

export type PodcastGenerationPhase =
  | "idle"
  | "planning"
  | "planning-done"
  | "scripting"
  | "done"
  | "failed";

export interface PodcastGenerationProgress {
  phase: PodcastGenerationPhase;
  /** 0..1 overall progress across the two AI calls. */
  progress: number;
  error?: string;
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
): Promise<Generation["result"]> {
  while (true) {
    if (signal.aborted) throw new DOMException("Aborted", "AbortError");
    const generation = await getGeneration(id);
    if (generation.status === "completed") {
      return generation.result;
    }
    if (generation.status === "failed" || generation.status === "cancelled") {
      throw new Error(generation.errorMessage || `Generation ${generation.status}.`);
    }
    onProgress(generation.status === "processing" ? 0.6 : 0.2);
    await sleep(POLL_INTERVAL_MS);
  }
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
      const plan = (await pollGeneration(
        planReq.generation.id,
        (p) => setProgress({ phase: "planning", progress: 0.05 + p * 0.35 }),
        controller.signal,
      )) as unknown as PodcastScriptPlan | null;
      setProgress({ phase: "planning-done", progress: 0.45 });

      // 2. Script call — grounded on the plan + the same config.
      const scriptReq = await requestGeneration({
        type: "podcast",
        projectId,
        collectionId,
        promptVersion: PODCAST_SCRIPT_PROMPT_VERSION,
        input: { podcastConfig: config, podcastPlan: plan ?? undefined, tweetIds, brief },
      });
      await pollGeneration(
        scriptReq.generation.id,
        (p) => setProgress({ phase: "scripting", progress: 0.5 + p * 0.4 }),
        controller.signal,
      );
      setProgress({ phase: "scripting", progress: 0.95 });

      // 3. Worker hook materialized the row — refetch it.
      await queryClient.invalidateQueries({
        queryKey: queryKeys.podcastScripts.detail(projectId),
      });
      const refetched = await queryClient.fetchQuery({
        queryKey: queryKeys.podcastScripts.detail(projectId),
      });
      setScript(refetched as PodcastScriptResource | null);
      setProgress({ phase: "done", progress: 1 });
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") return;
      setProgress({
        phase: "failed",
        progress: 0,
        error: err instanceof Error ? err.message : "Podcast generation failed.",
      });
    }
  }, [projectId, collectionId, tweetIds, config, brief, queryClient]);

  const reset = React.useCallback(() => {
    abortRef.current?.abort();
    setScript(null);
    setProgress({ phase: "idle", progress: 0 });
  }, []);

  React.useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  return { progress, script, start, reset };
}
