"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/query-factory";
import {
  getPodcastStudioScript,
  listPodcastScriptVersions,
  regeneratePodcastScript,
  validatePodcastScript,
} from "@/services/podcast-scripts";
import type {
  PodcastStudioRegenerationScope,
  PodcastStudioResource,
  PodcastStudioVersionsResult,
} from "@/types/podcast-studio";

/**
 * Podcast Script queries + mutations — Studio (v2) only.
 *
 * Legacy v1 hooks (`usePodcastScript`, `useSavePodcastScript`) and their
 * service wrappers have been removed along with the v1 podcast UI.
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
