import { apiClient } from "@/services/api-client";
import type {
  Collection,
  CollectionCreatePayload,
  CollectionListParams,
  CollectionListResult,
  CollectionUpdatePayload,
} from "@/types/collections";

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
