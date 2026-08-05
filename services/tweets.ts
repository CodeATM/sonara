import { apiClient } from "@/services/api-client";
import type {
  BulkCollectionLinkPayload,
  BulkTagLinkPayload,
  Tweet,
  TweetCollectionIdsPayload,
  TweetDetail,
  TweetIdsPayload,
  TweetListParams,
  TweetListResult,
  TweetTagIdsPayload,
} from "@/types/tweets";

/**
 * The backend wraps all responses in { success, message, data }.
 * This helper unwraps that envelope so service functions work with the actual
 * payload directly (mirrors `services/collections.ts`).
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

export async function getTweets(params: TweetListParams = {}): Promise<TweetListResult> {
  const response = await apiClient.get<unknown>("/tweets", {
    params: {
      q: params.search,
      favorite: params.favorite,
      archived: params.archived,
      author: params.author,
      tagId: params.tagId,
      collectionId: params.collectionId,
      page: params.page,
      cursor: params.cursor,
      limit: params.limit,
    },
  });
  return unwrap<TweetListResult>(response.data);
}

export async function getTweet(id: string): Promise<TweetDetail> {
  const response = await apiClient.get<unknown>(`/tweets/${id}`);
  return unwrap<{ tweet: TweetDetail }>(response.data).tweet;
}

export async function favoriteTweet(id: string): Promise<Tweet> {
  const response = await apiClient.post<unknown>(`/tweets/${id}/favorite`);
  return unwrap<{ tweet: Tweet }>(response.data).tweet;
}

export async function unfavoriteTweet(id: string): Promise<Tweet> {
  const response = await apiClient.delete<unknown>(`/tweets/${id}/favorite`);
  return unwrap<{ tweet: Tweet }>(response.data).tweet;
}

export async function archiveTweet(id: string): Promise<Tweet> {
  const response = await apiClient.post<unknown>(`/tweets/${id}/archive`);
  return unwrap<{ tweet: Tweet }>(response.data).tweet;
}

export async function restoreTweet(id: string): Promise<Tweet> {
  const response = await apiClient.delete<unknown>(`/tweets/${id}/archive`);
  return unwrap<{ tweet: Tweet }>(response.data).tweet;
}

export async function deleteTweet(id: string): Promise<void> {
  await apiClient.delete(`/tweets/${id}`);
}

export async function assignTags(tweetId: string, payload: TweetTagIdsPayload): Promise<unknown> {
  const response = await apiClient.post<unknown>(`/tweets/${tweetId}/tags`, payload);
  return unwrap<unknown>(response.data);
}

export async function removeTags(tweetId: string, payload: TweetTagIdsPayload): Promise<unknown> {
  const response = await apiClient.delete<unknown>(`/tweets/${tweetId}/tags`, {
    body: JSON.stringify(payload),
  });
  return unwrap<unknown>(response.data);
}

export async function removeTag(tweetId: string, tagId: string): Promise<unknown> {
  const response = await apiClient.delete<unknown>(`/tweets/${tweetId}/tags/${tagId}`);
  return unwrap<unknown>(response.data);
}

export async function addCollections(
  tweetId: string,
  payload: TweetCollectionIdsPayload,
): Promise<unknown> {
  const response = await apiClient.post<unknown>(`/tweets/${tweetId}/collections`, payload);
  return unwrap<unknown>(response.data);
}

export async function removeCollections(
  tweetId: string,
  payload: TweetCollectionIdsPayload,
): Promise<unknown> {
  const response = await apiClient.delete<unknown>(`/tweets/${tweetId}/collections`, {
    body: JSON.stringify(payload),
  });
  return unwrap<unknown>(response.data);
}

export async function removeCollection(tweetId: string, collectionId: string): Promise<unknown> {
  const response = await apiClient.delete<unknown>(`/tweets/${tweetId}/collections/${collectionId}`);
  return unwrap<unknown>(response.data);
}

// ─── Bulk operations ─────────────────────────────────────────────────────

export async function bulkArchive(ids: TweetIdsPayload): Promise<unknown> {
  const response = await apiClient.post<unknown>("/tweets/bulk/archive", ids);
  return unwrap<unknown>(response.data);
}

export async function bulkRestore(ids: TweetIdsPayload): Promise<unknown> {
  const response = await apiClient.post<unknown>("/tweets/bulk/restore", ids);
  return unwrap<unknown>(response.data);
}

export async function bulkFavorite(ids: TweetIdsPayload): Promise<unknown> {
  const response = await apiClient.post<unknown>("/tweets/bulk/favorite", ids);
  return unwrap<unknown>(response.data);
}

export async function bulkUnfavorite(ids: TweetIdsPayload): Promise<unknown> {
  const response = await apiClient.post<unknown>("/tweets/bulk/unfavorite", ids);
  return unwrap<unknown>(response.data);
}

export async function bulkDelete(ids: TweetIdsPayload): Promise<unknown> {
  const response = await apiClient.post<unknown>("/tweets/bulk/delete", ids);
  return unwrap<unknown>(response.data);
}

export async function bulkAddCollections(payload: BulkCollectionLinkPayload): Promise<unknown> {
  const response = await apiClient.post<unknown>("/tweets/bulk/collections", payload);
  return unwrap<unknown>(response.data);
}

export async function bulkRemoveCollections(payload: BulkCollectionLinkPayload): Promise<unknown> {
  const response = await apiClient.delete<unknown>("/tweets/bulk/collections", {
    body: JSON.stringify(payload),
  });
  return unwrap<unknown>(response.data);
}

export async function bulkAssignTags(payload: BulkTagLinkPayload): Promise<unknown> {
  const response = await apiClient.post<unknown>("/tweets/bulk/tags", payload);
  return unwrap<unknown>(response.data);
}

export async function bulkRemoveTags(payload: BulkTagLinkPayload): Promise<unknown> {
  const response = await apiClient.delete<unknown>("/tweets/bulk/tags", {
    body: JSON.stringify(payload),
  });
  return unwrap<unknown>(response.data);
}
