"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/query-factory";
import { savePodcastScript } from "@/services/podcast-scripts";
import { createAutosaveController } from "@/lib/article/autosave";
import type { AutosaveController } from "@/lib/article/autosave";
import type {
  PodcastScript,
  PodcastScriptResource,
} from "@/types/podcast-scripts";
import type { AutosaveState } from "@/types/articles";

export interface UsePodcastAutosaveOptions {
  projectId: string;
  /** Current script row (may be null before a script exists). */
  script: PodcastScriptResource | null;
  /** Called by the controller at save time to capture the latest script. */
  getContent: () => PodcastScript;
  debounceMs?: number;
  /** Conflict handling — e.g. force a refetch that replaces editor content. */
  onConflict?: () => void;
}

export interface UsePodcastAutosaveResult {
  state: AutosaveState;
  /** Register a new edit (resets the debounce timer). */
  markDirty: () => void;
  /** Force an immediate save (manual "Save" button). */
  saveNow: () => void;
}

const DEFAULT_DEBOUNCE_MS = 1500;

/**
 * Debounced autosave for the podcast script editor. All saves (autosave AND
 * manual save) flow through this single path against
 * `PATCH /api/projects/:id/podcast-script`.
 *
 * Optimistic concurrency: the controller echoes the cache's `documentVersion`;
 * a 409 `PODCAST_SCRIPT_VERSION_CONFLICT` emits `conflict`, the hook invalidates
 * the script query (refetch), and the caller reloads the editor content.
 */
export function usePodcastAutosave({
  projectId,
  script,
  getContent,
  debounceMs = DEFAULT_DEBOUNCE_MS,
  onConflict,
}: UsePodcastAutosaveOptions): UsePodcastAutosaveResult {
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
    const controller = createAutosaveController<PodcastScript>({
      debounceMs,
      getDocumentVersion: () => scriptRef.current?.documentVersion ?? 1,
      getContent: () => getContentRef.current(),
      save: async ({ documentVersion, content }) => {
        const saved = await savePodcastScript(projectId, { documentVersion, content });
        // Adopt the returned row (new documentVersion + canonical content) so
        // the next save echoes the fresh version instead of a stale 409.
        queryClient.setQueryData(queryKeys.podcastScripts.detail(projectId), saved);
        return { documentVersion: saved.documentVersion };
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
