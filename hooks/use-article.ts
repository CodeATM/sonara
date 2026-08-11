"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/query-factory";
import * as ArticleService from "@/services/articles";
import { getArticle, saveArticle } from "@/services/articles";
import type { Article, ArticleDraft } from "@/types/articles";

/**
 * Article queries + mutations (Phase 5).
 *
 * `useArticle` fetches the current draft for a project (`{article: null}` when
 * none exists yet). Save mutations carry the canonical ArticleDraft; a 409
 * `ARTICLE_VERSION_CONFLICT` is surfaced to the caller (the autosave hook turns
 * it into a refetch/reload).
 */
export function useArticle(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.articles.detail(projectId ?? ""),
    queryFn: () => {
      if (!projectId) throw new Error("Missing project id");
      return getArticle(projectId);
    },
    enabled: Boolean(projectId),
    placeholderData: (previous) => previous,
  });
}

export function useCreateArticle(projectId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (content?: ArticleDraft) => {
      if (!projectId) throw new Error("Missing project id");
      return ArticleService.createArticle(projectId, content);
    },
    onSuccess: (article) => {
      queryClient.setQueryData(queryKeys.articles.detail(article.projectId), article);
    },
  });
}

export interface SaveArticleMutationInput {
  projectId: string;
  documentVersion: number;
  content: ArticleDraft;
}

/** Raw save mutation — does NOT touch the cache (the autosave hook owns the cache). */
export function useSaveArticle() {
  return useMutation({
    mutationFn: ({ projectId, documentVersion, content }: SaveArticleMutationInput) =>
      saveArticle(projectId, { documentVersion, content }),
  });
}

export type { Article };
