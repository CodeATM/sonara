import type { Tweet } from "@/types/tweets";
import type { TweetItem } from "@/lib/mock-dashboard-data";

/**
 * Maps a backend `Tweet` onto the dashboard `TweetItem` shape. A tweet can live
 * in several collections; the UI models a single primary collection, so the
 * first membership wins. Tags map to their names for pill rendering.
 */
export function mapApiTweetToItem(
  tweet: Tweet,
  collectionNameFor: (id: string) => string | undefined = () => undefined,
): TweetItem {
  const primaryCollectionId = (tweet.collectionIds ?? [])[0] ?? null;
  const primaryCollectionName = primaryCollectionId
    ? collectionNameFor(primaryCollectionId)
    : undefined;

  return {
    id: tweet.id,
    name: tweet.authorName,
    handle: normalizeHandle(tweet.authorHandle),
    avatarUrl: tweet.authorAvatarUrl ?? undefined,
    content: tweet.text,
    collection: primaryCollectionName ?? "Unorganized",
    collectionId: primaryCollectionId,
    timeAgo: formatRelativeTime(new Date(tweet.savedAt)),
    capturedAt: tweet.savedAt,
    tags: (tweet.tags ?? []).map((tag) => tag.name),
    isFavorite: tweet.isFavorite,
    isArchived: tweet.isArchived,
    likesCount: tweet.metricsLikes,
    retweetsCount: tweet.metricsRetweets,
    mediaType: inferMediaType(tweet),
    mediaUrls: tweet.mediaUrls,
  };
}

/**
 * Maps a dashboard `TweetItem` back onto the backend `Tweet` shape. Used by the
 * Tweet Library to open the same `TweetInsightDialog` the project page uses.
 * Fields the item doesn't carry (source URL, replies, raw timestamps, etc.)
 * fall back to safe defaults; the dialog renders gracefully without them.
 */
export function mapItemToTweet(item: TweetItem): Tweet {
  return {
    id: item.id,
    publicId: item.id,
    userId: "",
    tweetId: item.id,
    text: item.content,
    authorHandle: item.handle,
    authorName: item.name,
    authorAvatarUrl: item.avatarUrl ?? null,
    sourceUrl: "",
    mediaUrls: item.mediaUrls ?? [],
    metricsLikes: item.likesCount,
    metricsRetweets: item.retweetsCount,
    metricsReplies: 0,
    isThread:
      item.mediaType === "thread" ||
      item.tags.includes("thread") ||
      item.content.includes("🧵") ||
      item.content.includes("1/"),
    isFavorite: item.isFavorite,
    isArchived: item.isArchived,
    deletedAt: null,
    rawMetadata: null,
    createdAt: item.capturedAt,
    savedAt: item.capturedAt,
    tags: item.tags.map((name) => ({ id: name, name })),
    collectionIds: item.collectionId ? [item.collectionId] : [],
  };
}

/**
 * The API stores handles with a leading `@` (the extension and validation
 * require it), but the dashboard `TweetItem` convention omits it — components
 * render `@{handle}`. Strip any leading `@` at the boundary.
 */
function normalizeHandle(handle: string): string {
  return (handle ?? "").replace(/^@+/, "");
}

function inferMediaType(tweet: Tweet): TweetItem["mediaType"] {
  if (tweet.isThread) return "thread";
  if (tweet.mediaUrls.some((url) => /\.(mp4|mov|webm)(\?|$)/i.test(url))) return "video";
  if (tweet.mediaUrls.length > 0) return "image";
  return "text";
}

function formatRelativeTime(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return date.toLocaleDateString();
}
