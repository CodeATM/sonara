import { apiClient } from "@/services/api-client";
import type {
  Collection,
  CollectionActivityParams,
  CollectionActivityResult,
  CollectionCreatePayload,
  CollectionDetailParams,
  CollectionDetailResult,
  CollectionListParams,
  CollectionListResult,
  CollectionUpdatePayload,
} from "@/types/collections";
import type { CollectionProjectsResult } from "@/types/projects";

/**
 * The backend wraps all responses in { success, message, data }.
 * This helper unwraps that envelope so service functions work with
 * the actual payload directly (mirrors `services/auth.ts`).
 */
interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

function unwrap<T>(raw: unknown): T {
  if (
    raw !== null &&
    typeof raw === "object" &&
    "data" in (raw as object) &&
    "success" in (raw as object)
  ) {
    return (raw as ApiEnvelope<T>).data;
  }
  return raw as T;
}

export async function getCollections(
  params: CollectionListParams = {},
): Promise<CollectionListResult> {
  const response = await apiClient.get<unknown>("/collections", {
    params: {
      q: params.search,
      status: params.status,
      page: params.page,
      limit: params.limit,
      sort: params.sort,
      size: params.size,
    },
  });
  return unwrap<CollectionListResult>(response.data);
}

export async function getCollection(
  id: string,
  params: CollectionDetailParams = {},
): Promise<CollectionDetailResult> {
  const response = await apiClient.get<unknown>(`/collections/${id}`, {
    params: {
      cursor: params.cursor,
      limit: params.limit,
    },
  });
  return unwrap<CollectionDetailResult>(response.data);
}

export async function getCollectionProjects(id: string): Promise<CollectionProjectsResult> {
  const response = await apiClient.get<unknown>(`/collections/${id}/projects`);
  return unwrap<CollectionProjectsResult>(response.data);
}

export async function getCollectionActivity(
  id: string,
  params: CollectionActivityParams = {},
): Promise<CollectionActivityResult> {
  const response = await apiClient.get<unknown>(`/collections/${id}/activity`, {
    params: { limit: params.limit },
  });
  return unwrap<CollectionActivityResult>(response.data);
}

export async function createCollection(
  payload: CollectionCreatePayload,
): Promise<Collection> {
  const response = await apiClient.post<unknown>("/collections", payload);
  const data = unwrap<{ collection: Collection }>(response.data);
  return data.collection;
}

export async function updateCollection(
  id: string,
  payload: CollectionUpdatePayload,
): Promise<Collection> {
  const response = await apiClient.patch<unknown>(`/collections/${id}`, payload);
  const data = unwrap<{ collection: Collection }>(response.data);
  return data.collection;
}

export async function deleteCollection(id: string): Promise<void> {
  await apiClient.delete(`/collections/${id}`);
}
