"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/query-factory";
import { savePodcastStudioScript } from "@/services/podcast-scripts";
import { createAutosaveController } from "@/lib/article/autosave";
import type { AutosaveController } from "@/lib/article/autosave";
import type { AutosaveState } from "@/types/articles";
import type {
  PodcastStudioResource,
  PodcastStudioScript,
} from "@/types/podcast-studio";

export interface UsePodcastStudioAutosaveOptions {
  projectId: string;
  /** Current v2 script row (may be null before a script exists). */
  script: PodcastStudioResource | null;
  /** Called by the controller at save time to capture the latest script. */
  getContent: () => PodcastStudioScript;
  debounceMs?: number;
  /** Conflict handling — e.g. force a refetch that replaces editor content. */
  onConflict?: () => void;
}

export interface UsePodcastStudioAutosaveResult {
  state: AutosaveState;
  /** Register a new edit (resets the debounce timer). */
  markDirty: () => void;
  /** Force an immediate save (manual "Save" button). */
  saveNow: () => void;
}

const DEFAULT_DEBOUNCE_MS = 1500;

/**
 * Debounced autosave for the podcast STUDIO editor. Same contract as the v1
 * `usePodcastAutosave` (optimistic concurrency via `documentVersion`, 409 →
 * `conflict` → invalidate) but typed for the canonical v2 script and the
 * v2 save service.
 */
export function usePodcastStudioAutosave({
  projectId,
  script,
  getContent,
  debounceMs = DEFAULT_DEBOUNCE_MS,
  onConflict,
}: UsePodcastStudioAutosaveOptions): UsePodcastStudioAutosaveResult {
  const queryClient = useQueryClient();
  const [state, setState] = React.useState<AutosaveState>({ kind: "idle" });

  const scriptRef = React.useRef(script);
  scriptRef.current = script;
  const getContentRef = React.useRef(getContent);
  getContentRef.current = getContent;
  const onConflictRef = React.useRef(onConflict);
  onConflictRef.current = onConflict;

  const controllerRef = React.useRef<AutosaveController | null>(null);

  React.useEffect(() => {
    const controller = createAutosaveController<PodcastStudioScript, number>({
      debounceMs,
      getRevision: () => scriptRef.current?.documentVersion ?? 1,
      getContent: () => getContentRef.current(),
      save: async ({ revision, content }) => {
        const saved = await savePodcastStudioScript(projectId, { documentVersion: revision, content });
        queryClient.setQueryData(queryKeys.podcastScripts.detail(projectId), saved);
        return { revision: saved.documentVersion };
      },
      onEvent: setState,
      onConflict: async () => {
        queryClient.invalidateQueries({ queryKey: queryKeys.podcastScripts.detail(projectId) });
        onConflictRef.current?.();
      },
      conflictCode: "PODCAST_SCRIPT_VERSION_CONFLICT",
    });

    controllerRef.current = controller;
    return () => controller.dispose();
  }, [projectId, debounceMs, queryClient]);

  const markDirty = React.useCallback(() => {
    controllerRef.current?.markDirty();
  }, []);

  const saveNow = React.useCallback(() => {
    controllerRef.current?.saveNow();
  }, []);

  return { state, markDirty, saveNow };
}
