import type { PaginationMeta } from "@/types/common";

/** Collection lifecycle states, mirroring the server `CollectionStatus` enum. */
export type CollectionStatus = "planning" | "ready" | "generating" | "published" | "archived";

/** Cover rendering style, mirroring the server `CollectionCoverType` enum. */
export type CollectionCoverType = "pattern" | "avatars" | "artwork" | "media";

/** A collection as returned by `GET /api/collections`. */
export interface Collection {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  status: CollectionStatus;
  coverType: CollectionCoverType;
  coverValue: string;
  tweetCount: number;
  createdAt: string;
  updatedAt: string;
}

export type CollectionSort = "updated" | "created" | "alpha" | "size";
export type CollectionSize = "large" | "small";

export interface CollectionListParams {
  search?: string;
  status?: CollectionStatus;
  page?: number;
  limit?: number;
  sort?: CollectionSort;
  size?: CollectionSize;
}

export interface CollectionListResult {
  items: Collection[];
  pagination: PaginationMeta;
}

export interface CollectionCreatePayload {
  name: string;
  description?: string;
  status?: CollectionStatus;
  coverType?: CollectionCoverType;
  coverValue?: string;
}

export interface CollectionUpdatePayload {
  name?: string;
  description?: string | null;
  status?: CollectionStatus;
  coverType?: CollectionCoverType;
  coverValue?: string;
}
