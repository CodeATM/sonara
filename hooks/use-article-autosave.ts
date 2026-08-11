"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/query-factory";
import { saveArticle } from "@/services/articles";
import { createAutosaveController } from "@/lib/article/autosave";
import type { AutosaveController } from "@/lib/article/autosave";
import type { Article, ArticleDraft, AutosaveState } from "@/types/articles";

export interface UseArticleAutosaveOptions {
  projectId: string;
  /** Current article row (may be null before a draft exists). */
  article: Article | null;
  /** Called by the controller at save time to capture the latest draft. */
  getContent: () => ArticleDraft;
  debounceMs?: number;
  /** Conflict handling — e.g. force a refetch that replaces editor content. */
  onConflict?: () => void;
}

export interface UseArticleAutosaveResult {
  state: AutosaveState;
  /** Register a new edit (resets the debounce timer). */
  markDirty: () => void;
  /** Force an immediate save (manual "Save" button). */
  saveNow: () => void;
}

const DEFAULT_DEBOUNCE_MS = 1500;

/**
 * Debounced autosave for the article editor. All saves (autosave AND manual
 * save) flow through this single path against `PATCH /api/projects/:id/article`.
 *
 * Optimistic concurrency: the controller echoes the cache's `updatedAt` (edits
 * never bump `documentVersion` — only regeneration does); a 409
 * `ARTICLE_VERSION_CONFLICT` emits `conflict`, the hook invalidates the
 * article query (refetch), and the caller reloads the editor content.
 */
export function useArticleAutosave({
  projectId,
  article,
  getContent,
  debounceMs = DEFAULT_DEBOUNCE_MS,
  onConflict,
}: UseArticleAutosaveOptions): UseArticleAutosaveResult {
  const queryClient = useQueryClient();
  const [state, setState] = React.useState<AutosaveState>({ kind: "idle" });

  // Keep the latest article + callbacks in refs so the controller's closures
  // always see current values without being recreated on every render.
  const articleRef = React.useRef(article);
  articleRef.current = article;
  const getContentRef = React.useRef(getContent);
  getContentRef.current = getContent;
  const onConflictRef = React.useRef(onConflict);
  onConflictRef.current = onConflict;

  const controllerRef = React.useRef<AutosaveController | null>(null);

  React.useEffect(() => {
    const controller = createAutosaveController<ArticleDraft>({
      debounceMs,
      getRevision: () => articleRef.current?.updatedAt ?? new Date().toISOString(),
      getContent: () => getContentRef.current(),
      save: async ({ revision, content }) => {
        const saved = await saveArticle(projectId, { updatedAt: revision, content });
        // Adopt the returned row (fresh updatedAt + canonical content) so
        // the next save echoes the fresh revision instead of a stale 409.
        queryClient.setQueryData(queryKeys.articles.detail(projectId), saved);
        return { revision: saved.updatedAt };
      },
      onEvent: setState,
      onConflict: async () => {
        // Reload the server's current draft so the user can continue from a
        // non-conflicting baseline.
        queryClient.invalidateQueries({ queryKey: queryKeys.articles.detail(projectId) });
        onConflictRef.current?.();
      },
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
