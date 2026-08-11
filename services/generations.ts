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

export type { Generation };
