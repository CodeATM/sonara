import { apiClient } from "@/services/api-client";
import type {
  Tag,
  TagCreatePayload,
  TagListParams,
  TagListResult,
  TagUpdatePayload,
} from "@/types/tags";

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

export async function getTags(params: TagListParams = {}): Promise<TagListResult> {
  const response = await apiClient.get<unknown>("/tags", {
    params: {
      q: params.search,
      page: params.page,
      limit: params.limit,
      sort: params.sort,
    },
  });
  return unwrap<TagListResult>(response.data);
}

export async function createTag(payload: TagCreatePayload): Promise<Tag> {
  const response = await apiClient.post<unknown>("/tags", payload);
  const data = unwrap<{ tag: Tag }>(response.data);
  return data.tag;
}

export async function updateTag(id: string, payload: TagUpdatePayload): Promise<Tag> {
  const response = await apiClient.patch<unknown>(`/tags/${id}`, payload);
  const data = unwrap<{ tag: Tag }>(response.data);
  return data.tag;
}

export async function deleteTag(id: string): Promise<void> {
  await apiClient.delete(`/tags/${id}`);
}
