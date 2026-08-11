"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/query-factory";
import { regenerateArticle } from "@/services/articles";
import {
  pollGenerationUntilTerminal,
  GenerationTimeoutError,
} from "@/lib/generation-polling";
import { useArticle } from "@/hooks/use-article";
import type { Article } from "@/types/articles";

export type RegenerationState =
  | { kind: "idle" }
  | { kind: "running" }
  | { kind: "done"; article: Article | null }
  | { kind: "failed"; message: string }
  | { kind: "timeout"; generationId: string; message: string };

// The worker persists `completed` BEFORE the completion hook materializes the
// article row (markCompleted → onCompleted), so poll the article until it
// points at this generation before loading the editor. Bounded so a never-
// materializing run can't spin forever.
const POLL_INTERVAL_MS = 2000;
const MAX_MATERIALIZE_ATTEMPTS = 30;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Regenerate the current article draft from its stored plan + intent
 * (backend-owned). Polls the newly-created generation and, once completed,
 * refetches the article row so the editor reloads the fresh canonical draft.
 */
export function useArticleRegeneration(projectId: string) {
  const queryClient = useQueryClient();
  const { data: article } = useArticle(projectId);
  const [state, setState] = React.useState<RegenerationState>({ kind: "idle" });
  const abortRef = React.useRef<AbortController | null>(null);
  const generationIdRef = React.useRef<string | null>(null);

  const settle = React.useCallback(async (generationId: string, signal: AbortSignal) => {
    let materializeAttempts = 0;
    while (true) {
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      await queryClient.invalidateQueries({
        queryKey: queryKeys.articles.detail(projectId),
      });
      const latest = await queryClient.fetchQuery<Article | null>({
        queryKey: queryKeys.articles.detail(projectId),
      });
      if (latest && latest.generationId === generationId) break;
      if (materializeAttempts >= MAX_MATERIALIZE_ATTEMPTS) break;
      materializeAttempts += 1;
      await sleep(POLL_INTERVAL_MS);
    }

    await queryClient.invalidateQueries({
      queryKey: queryKeys.articles.versions(projectId),
    });
    const refetched = await queryClient.fetchQuery<Article | null>({
      queryKey: queryKeys.articles.detail(projectId),
    });
    setState({ kind: "done", article: refetched ?? null });
  }, [projectId, queryClient]);

  const run = React.useCallback(
    async (generationId: string, signal: AbortSignal) => {
      await pollGenerationUntilTerminal(generationId, { signal });
      await settle(generationId, signal);
    },
    [settle],
  );

  const regenerate = React.useCallback(
    async (brief?: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setState({ kind: "running" });

      try {
        const { generation } = await regenerateArticle(projectId, brief);
        generationIdRef.current = generation.id;
        await run(generation.id, controller.signal);
        generationIdRef.current = null;
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") return;
        if (err instanceof GenerationTimeoutError) {
          setState({
            kind: "timeout",
            generationId: err.generationId,
            message: err.message,
          });
          return;
        }
        setState({
          kind: "failed",
          message: err instanceof Error ? err.message : "Could not regenerate the article.",
        });
      }
    },
    [projectId, run],
  );

  const keepChecking = React.useCallback(async () => {
    const generationId = generationIdRef.current;
    if (!generationId) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setState({ kind: "running" });
    try {
      await run(generationId, controller.signal);
      generationIdRef.current = null;
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") return;
      if (err instanceof GenerationTimeoutError) {
        setState({
          kind: "timeout",
          generationId: err.generationId,
          message: err.message,
        });
        return;
      }
      setState({
        kind: "failed",
        message: err instanceof Error ? err.message : "Could not regenerate the article.",
      });
    }
  }, [run]);

  React.useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  return { state, article, regenerate, keepChecking };
}