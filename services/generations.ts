import { apiClient } from "@/services/api-client";
import type { Generation, RequestGenerationPayload } from "@/types/articles";

/**
 * Generation service — Phase 5 client-driven two-call flow.
 *
 * The client drives article generation in two API calls (no dedicated article
 * generation endpoint):
 *   1. planning call  -> `promptVersion: article-editorial-plan-v1` with
 *      `input.intent`; the completed `result` is an `EditorialPlan`.
 *   2. draft call     -> `promptVersion: article.generation.v1` with
 *      `input.editorialPlan`; the worker completion hook materializes the
 *      `articles` row, which the client then refetches.
 */
interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

function unwrap<T>(raw: unknown): T {
  return (raw as ApiEnvelope<T>).data;
}

export async function requestGeneration(
  payload: RequestGenerationPayload,
): Promise<{ generation: Generation; reused: boolean }> {
  const response = await apiClient.post<unknown>("/generations", payload);
  return unwrap<{ generation: Generation; reused: boolean }>(response.data);
}

export async function getGeneration(id: string): Promise<Generation> {
  const response = await apiClient.get<unknown>(`/generations/${id}`);
  const data = unwrap<{ generation: Generation }>(response.data);
  return data.generation;
}

/**
 * `GET /api/generations/latest` — the newest generation for a project
 * (optionally narrowed by `type` / `promptVersion`). Returns `null` when no
 * matching generation exists; used to resume an interrupted article flow
 * without re-spending tokens.
 */
export async function getLatestGeneration(
  projectId: string,
  opts?: { type?: Generation["type"]; promptVersion?: string },
): Promise<Generation | null> {
  const params = new URLSearchParams({ projectId });
  if (opts?.type) params.set("type", opts.type);
  if (opts?.promptVersion) params.set("promptVersion", opts.promptVersion);
  const response = await apiClient.get<unknown>(`/generations/latest?${params.toString()}`);
  const data = unwrap<{ generation: Generation | null }>(response.data);
  return data.generation;
}

export type { Generation };
