"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/query-factory";
import { saveNewsletter } from "@/services/newsletters";
import { createAutosaveController } from "@/lib/article/autosave";
import type { AutosaveController } from "@/lib/article/autosave";
import type { NewsletterDraft, NewsletterResource } from "@/types/newsletter";
import type { AutosaveState } from "@/types/articles";

export interface UseNewsletterAutosaveOptions {
  projectId: string;
  /** Current newsletter row (may be null before an edition exists). */
  newsletter: NewsletterResource | null;
  /** Called by the controller at save time to capture the latest draft. */
  getContent: () => NewsletterDraft;
  debounceMs?: number;
  /** Conflict handling — e.g. force a refetch that replaces editor content. */
  onConflict?: () => void;
}

export interface UseNewsletterAutosaveResult {
  state: AutosaveState;
  /** Register a new edit (resets the debounce timer). */
  markDirty: () => void;
  /** Force an immediate save (manual "Save" button). */
  saveNow: () => void;
}

const DEFAULT_DEBOUNCE_MS = 1500;

/**
 * Debounced autosave for the newsletter editor. All saves (autosave AND manual
 * save) flow through this single path against
 * `PATCH /api/projects/:id/newsletter`.
 *
 * Optimistic concurrency: the controller echoes the cache's `updatedAt` (edits
 * never bump `documentVersion` — only regeneration does); a 409
 * `NEWSLETTER_VERSION_CONFLICT` emits `conflict`, the hook invalidates the
 * newsletter query (refetch), and the caller reloads the editor content.
 */
export function useNewsletterAutosave({
  projectId,
  newsletter,
  getContent,
  debounceMs = DEFAULT_DEBOUNCE_MS,
  onConflict,
}: UseNewsletterAutosaveOptions): UseNewsletterAutosaveResult {
  const queryClient = useQueryClient();
  const [state, setState] = React.useState<AutosaveState>({ kind: "idle" });

  const newsletterRef = React.useRef(newsletter);
  newsletterRef.current = newsletter;
  const getContentRef = React.useRef(getContent);
  getContentRef.current = getContent;
  const onConflictRef = React.useRef(onConflict);
  onConflictRef.current = onConflict;

  const controllerRef = React.useRef<AutosaveController | null>(null);

  React.useEffect(() => {
    const controller = createAutosaveController<NewsletterDraft>({
      debounceMs,
      getRevision: () => newsletterRef.current?.updatedAt ?? new Date().toISOString(),
      getContent: () => getContentRef.current(),
      save: async ({ revision, content }) => {
        const saved = await saveNewsletter(projectId, { updatedAt: revision, content });
        // Adopt the returned row (fresh updatedAt + canonical content) so
        // the next save echoes the fresh revision instead of a stale 409.
        queryClient.setQueryData(queryKeys.newsletters.detail(projectId), saved);
        return { revision: saved.updatedAt };
      },
      onEvent: setState,
      onConflict: async () => {
        queryClient.invalidateQueries({ queryKey: queryKeys.newsletters.detail(projectId) });
        onConflictRef.current?.();
      },
      conflictCode: "NEWSLETTER_VERSION_CONFLICT",
    });

    controllerRef.current = controller;
    return () => {
      // Flush pending edits before tearing the controller down (e.g. toggling
      // to preview unmounts the editor). The in-flight save survives dispose.
      controller.flush();
      controller.dispose();
    };
  }, [projectId, debounceMs, queryClient]);

  const markDirty = React.useCallback(() => {
    controllerRef.current?.markDirty();
  }, []);

  const saveNow = React.useCallback(() => {
    controllerRef.current?.saveNow();
  }, []);

  return { state, markDirty, saveNow };
}