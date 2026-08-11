import { apiClient } from "@/services/api-client";
import type { Article, ArticleDraft, ArticleVersionsResult, Generation } from "@/types/articles";

/**
 * Article service — Phase 5 current-draft API.
 *
 * The backend wraps every response in { success, message, data }; these
 * helpers unwrap the envelope (same pattern as `services/projects.ts`).
 */
interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

function unwrap<T>(raw: unknown): T {
  return (raw as ApiEnvelope<T>).data;
}

export interface SaveArticleInput {
  /** The article row's `updatedAt` the client last read (concurrency token). */
  updatedAt: string;
  content: ArticleDraft;
}

export async function getArticle(projectId: string): Promise<Article | null> {
  const response = await apiClient.get<unknown>(`/projects/${projectId}/article`);
  const data = unwrap<{ article: Article | null }>(response.data);
  return data.article;
}

export async function createArticle(
  projectId: string,
  content?: ArticleDraft,
): Promise<Article> {
  const response = await apiClient.post<unknown>(`/projects/${projectId}/article`, {
    content: content ?? undefined,
  });
  const data = unwrap<{ article: Article }>(response.data);
  return data.article;
}

export async function saveArticle(
  projectId: string,
  input: SaveArticleInput,
): Promise<Article> {
  const response = await apiClient.patch<unknown>(`/projects/${projectId}/article`, input);
  const data = unwrap<{ article: Article }>(response.data);
  return data.article;
}

export async function listArticleVersions(
  projectId: string,
): Promise<ArticleVersionsResult> {
  const response = await apiClient.get<unknown>(`/projects/${projectId}/article/versions`);
  const data = unwrap<ArticleVersionsResult>(response.data);
  return data;
}

/**
 * POST /api/projects/:id/article/regenerate — re-enqueues an
 * `article.generation.v1` run from the stored plan + intent, returns the new
 * generation to poll (the worker completion hook materializes the new draft).
 */
export async function regenerateArticle(
  projectId: string,
  brief?: string,
): Promise<{ generation: Generation }> {
  const response = await apiClient.post<unknown>(`/projects/${projectId}/article/regenerate`, {
    brief: brief?.trim() ? brief.trim() : undefined,
  });
  const data = unwrap<{ generation: Generation; article: Article }>(response.data);
  return { generation: data.generation };
}
