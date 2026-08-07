export interface TweetTagRef {
  id: string;
  name: string;
}

/**
 * A saved tweet as returned by `GET /api/tweets`. List responses carry the
 * user's tags and collection memberships so filters/pills render without extra
 * round-trips.
 */
export interface Tweet {
  id: string;
  publicId: string;
  userId: string;
  tweetId: string;
  text: string;
  authorHandle: string;
  authorName: string;
  authorAvatarUrl: string | null;
  sourceUrl: string;
  mediaUrls: string[];
  metricsLikes: number;
  metricsRetweets: number;
  metricsReplies: number;
  isThread: boolean;
  isFavorite: boolean;
  isArchived: boolean;
  deletedAt: string | null;
  rawMetadata: Record<string, unknown> | null;
  createdAt: string;
  savedAt: string;
  tags: TweetTagRef[];
  collectionIds: string[];
}

/** `GET /api/tweets/:id` nests tag names and collection refs. */
export interface TweetDetail extends Omit<Tweet, "tags" | "collectionIds"> {
  tags: string[];
  collections: { id: string; name: string }[];
}

export interface TweetListParams {
  search?: string;
  favorite?: boolean;
  archived?: boolean;
  author?: string;
  tagId?: string;
  collectionId?: string;
  page?: number;
  cursor?: string;
  limit?: number;
}

export interface TweetListResult {
  items: Tweet[];
  pagination: {
    page?: number;
    limit: number;
    total?: number;
    totalPages?: number;
    cursor?: string | null;
    hasMore?: boolean;
    nextCursor?: string | null;
  };
}

export interface TweetIdsPayload {
  tweetIds: string[];
}

export interface TweetTagIdsPayload {
  tagIds: string[];
}

export interface TweetCollectionIdsPayload {
  collectionIds: string[];
}

export interface BulkTagLinkPayload extends TweetIdsPayload {
  tagIds: string[];
}

export interface BulkCollectionLinkPayload extends TweetIdsPayload {
  collectionIds: string[];
}
