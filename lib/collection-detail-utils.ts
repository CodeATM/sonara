/**
 * Pure utility functions for the Collection Detail Page.
 * No React imports — these are independently testable.
 */
import type { TweetItem } from "@/lib/mock-dashboard-data";

export type SortOrder = "recent" | "oldest" | "most-liked" | "most-retweeted";

// ─── Filtering ────────────────────────────────────────────────────────────────

export function filterByCollection(tweets: TweetItem[], collectionId: string): TweetItem[] {
  return tweets.filter((t) => t.collectionId === collectionId);
}

export function applySearch(tweets: TweetItem[], query: string): TweetItem[] {
  if (!query.trim()) return tweets;
  const q = query.trim().toLowerCase();
  return tweets.filter(
    (t) =>
      t.content.toLowerCase().includes(q) ||
      t.name.toLowerCase().includes(q) ||
      t.handle.toLowerCase().includes(q)
  );
}

export function applyTagFilter(tweets: TweetItem[], activeTags: string[]): TweetItem[] {
  if (activeTags.length === 0) return tweets;
  return tweets.filter((t) =>
    t.tags.some((tag) => activeTags.includes(tag))
  );
}

// ─── Sorting ─────────────────────────────────────────────────────────────────

export function sortTweets(tweets: TweetItem[], order: SortOrder): TweetItem[] {
  const sorted = [...tweets];
  switch (order) {
    case "recent":
      return sorted.sort((a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime());
    case "oldest":
      return sorted.sort((a, b) => new Date(a.capturedAt).getTime() - new Date(b.capturedAt).getTime());
    case "most-liked":
      return sorted.sort((a, b) => b.likesCount - a.likesCount);
    case "most-retweeted":
      return sorted.sort((a, b) => b.retweetsCount - a.retweetsCount);
    default:
      return sorted;
  }
}

// ─── Derivations ─────────────────────────────────────────────────────────────

export function getUniqueTags(tweets: TweetItem[]): string[] {
  const tagSet = new Set<string>();
  tweets.forEach((t) => t.tags.forEach((tag) => tagSet.add(tag)));
  return Array.from(tagSet);
}

export function getPopularTags(tweets: TweetItem[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  tweets.forEach((t) =>
    t.tags.forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1))
  );
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count);
}

export function getUniqueAuthors(
  tweets: TweetItem[]
): { name: string; handle: string; avatarUrl?: string }[] {
  const seen = new Set<string>();
  const authors: { name: string; handle: string; avatarUrl?: string }[] = [];
  for (const t of tweets) {
    if (!seen.has(t.handle)) {
      seen.add(t.handle);
      authors.push({ name: t.name, handle: t.handle, avatarUrl: t.avatarUrl });
    }
  }
  return authors;
}

// ─── Chip Formatters ─────────────────────────────────────────────────────────

export function formatTweetCount(n: number): string {
  return n === 1 ? "1 Tweet" : `${n} Tweets`;
}

export function formatTagCount(n: number): string {
  return `${n} Tags`;
}

export function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export function formatCreatedDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// ─── Activity ────────────────────────────────────────────────────────────────

/**
 * Turns a raw audit action (e.g. `collection.tweet_added`) into a short,
 * human-readable label for the Recent Activity feed. Tweet counts prefer the
 * pre-computed `added`/`removed` metadata and fall back to the id list length.
 */
export function describeCollectionActivity(
  action: string,
  metadata: Record<string, unknown> = {}
): string {
  const count = (key: string): number => {
    const value = metadata[key];
    if (typeof value === "number") return value;
    return Array.isArray(value) ? value.length : 0;
  };

  switch (action) {
    case "collection.created":
      return "Collection created";
    case "collection.updated":
      return "Collection details updated";
    case "collection.deleted":
      return "Collection deleted";
    case "collection.tweet_added": {
      const n = count("added") || count("tweetIds");
      return n === 1 ? "1 tweet added" : `${n} tweets added`;
    }
    case "collection.tweet_removed": {
      const n = count("removed") || count("tweetIds");
      return n === 1 ? "1 tweet removed" : `${n} tweets removed`;
    }
    default:
      return action
        .replace(/[._]/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());
  }
}
