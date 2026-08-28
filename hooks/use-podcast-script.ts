"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/query-factory";
import {
  getPodcastScript,
  getPodcastStudioScript,
  listPodcastScriptVersions,
  regeneratePodcastScript,
  savePodcastScript,
  validatePodcastScript,
} from "@/services/podcast-scripts";
import type {
  PodcastQualityReport,
  PodcastScript,
  PodcastScriptResource,
} from "@/types/podcast-scripts";
import type {
  PodcastStudioRegenerationScope,
  PodcastStudioResource,
  PodcastStudioVersionsResult,
} from "@/types/podcast-studio";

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

/**
 * Studio (v2) projection of the project's script row. Same cache key as
 * `usePodcastScript` — the two never mount for the same row concurrently
 * (dispatch chooses the flow). Read through this when the canonical content
 * is a v2 `PodcastStudioScript`.
 */
export function usePodcastStudioScript(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.podcastScripts.detail(projectId ?? ""),
    queryFn: () => {
      if (!projectId) throw new Error("Missing project id");
      return getPodcastStudioScript(projectId);
    },
    enabled: Boolean(projectId),
    placeholderData: (previous) => previous,
  });
}

export type { PodcastStudioResource };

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
  /** Targeted regeneration scope — only honored for `podcast.script.v2` rows. */
  scope?: PodcastStudioRegenerationScope;
}

/** Re-enqueues a script call through the backend (never client-side). */
export function useRegeneratePodcastScript() {
  return useMutation({
    mutationFn: ({ projectId, brief, scope }: RegeneratePodcastScriptMutationInput) =>
      regeneratePodcastScript({ projectId, brief, scope }),
  });
}

/** Version history — every completed `podcast.script.v2` run, newest first. */
export function usePodcastScriptVersions(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.podcastScripts.versions(projectId ?? ""),
    queryFn: () => {
      if (!projectId) throw new Error("Missing project id");
      return listPodcastScriptVersions(projectId);
    },
    enabled: Boolean(projectId),
    placeholderData: (previous) => previous,
  });
}

export type { PodcastStudioVersionsResult };

export type { PodcastScriptResource, PodcastQualityReport };
