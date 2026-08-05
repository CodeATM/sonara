import type { PaginationMeta } from "@/types/common";

/** A global tag as returned by `GET /api/tags`. */
export interface Tag {
  id: string;
  userId: string;
  name: string;
  usageCount: number;
  createdAt: string;
}

export type TagSort = "newest" | "oldest" | "alpha";

export interface TagListParams {
  search?: string;
  page?: number;
  limit?: number;
  sort?: TagSort;
}

export interface TagListResult {
  items: Tag[];
  pagination: PaginationMeta;
}

export interface TagCreatePayload {
  name: string;
}

export interface TagUpdatePayload {
  name: string;
}
