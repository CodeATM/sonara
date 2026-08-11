"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/query-factory";
import { getGeneration } from "@/services/generations";
import { regenerateArticle } from "@/services/articles";
import { useArticle } from "@/hooks/use-article";
import type { Article } from "@/types/articles";

export type RegenerationState =
  | { kind: "idle" }
  | { kind: "running" }
  | { kind: "done"; article: Article | null }
  | { kind: "failed"; message: string };

const POLL_INTERVAL_MS = 2000;
// The worker persists `completed` BEFORE the completion hook materializes the
// article row (markCompleted → onCompleted), so poll the article until it
// points at this generation before loading the editor. Bounded so a never-
// materializing run can't spin forever.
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

  const regenerate = React.useCallback(
    async (brief?: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setState({ kind: "running" });

      try {
        const { generation } = await regenerateArticle(projectId, brief);
        let materializeAttempts = 0;
        while (true) {
          if (controller.signal.aborted) return;
          const polled = await getGeneration(generation.id);
          if (polled.status === "failed" || polled.status === "cancelled") {
            throw new Error(polled.errorMessage || `Generation ${polled.status}.`);
          }
          if (polled.status === "completed") {
            await queryClient.invalidateQueries({
              queryKey: queryKeys.articles.detail(projectId),
            });
            const latest = await queryClient.fetchQuery<Article | null>({
              queryKey: queryKeys.articles.detail(projectId),
            });
            if (latest && latest.generationId === generation.id) break;
            if (materializeAttempts >= MAX_MATERIALIZE_ATTEMPTS) break;
            materializeAttempts += 1;
          }
          await sleep(POLL_INTERVAL_MS);
        }

        await queryClient.invalidateQueries({
          queryKey: queryKeys.articles.versions(projectId),
        });
        const refetched = await queryClient.fetchQuery<Article | null>({
          queryKey: queryKeys.articles.detail(projectId),
        });
        setState({ kind: "done", article: refetched ?? null });
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") return;
        setState({
          kind: "failed",
          message: err instanceof Error ? err.message : "Could not regenerate the article.",
        });
      }
    },
    [projectId, queryClient],
  );

  React.useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  return { state, article, regenerate };
}