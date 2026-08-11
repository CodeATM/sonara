"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/query-factory";
import {
  getPodcastScript,
  regeneratePodcastScript,
  savePodcastScript,
  validatePodcastScript,
} from "@/services/podcast-scripts";
import type {
  PodcastQualityReport,
  PodcastScript,
  PodcastScriptResource,
} from "@/types/podcast-scripts";

/**
 * Podcast Script queries + mutations.
 *
 * `usePodcastScript` fetches the current episode script for a project
 * (`{podcastScript: null}` when none exists yet). Save mutations carry the
 * canonical PodcastScript; a 409 `PODCAST_SCRIPT_VERSION_CONFLICT` is surfaced
 * to the caller (the autosave hook turns it into a refetch/reload).
 */
export function usePodcastScript(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.podcastScripts.detail(projectId ?? ""),
    queryFn: () => {
      if (!projectId) throw new Error("Missing project id");
      return getPodcastScript(projectId);
    },
    enabled: Boolean(projectId),
    placeholderData: (previous) => previous,
  });
}

export interface SavePodcastScriptMutationInput {
  projectId: string;
  documentVersion: number;
  content: PodcastScript;
}

/**
 * Raw save mutation — does NOT touch the cache (the autosave hook owns the
 * cache and must adopt the returned row to echo the fresh documentVersion).
 */
export function useSavePodcastScript() {
  return useMutation({
    mutationFn: ({ projectId, documentVersion, content }: SavePodcastScriptMutationInput) =>
      savePodcastScript(projectId, { documentVersion, content }),
  });
}

/** Deterministic quality pass — persists the report on the row, returns it. */
export function useValidatePodcastScript(projectId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => {
      if (!projectId) throw new Error("Missing project id");
      return validatePodcastScript(projectId);
    },
    onSuccess: ({ podcastScript }) => {
      if (projectId) {
        queryClient.setQueryData(queryKeys.podcastScripts.detail(projectId), podcastScript);
      }
    },
  });
}

export interface RegeneratePodcastScriptMutationInput {
  projectId: string;
  brief?: string;
}

/** Re-enqueues a script call through the backend (never client-side). */
export function useRegeneratePodcastScript() {
  return useMutation({
    mutationFn: ({ projectId, brief }: RegeneratePodcastScriptMutationInput) =>
      regeneratePodcastScript(projectId, brief),
  });
}

export type { PodcastScriptResource, PodcastQualityReport };
