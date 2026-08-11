/**
 * Deterministic collection analysis — derived entirely from the real tweet
 * data already loaded in the editor (no AI call, no invented content).
 */
import type { Tweet } from "@/types/tweets";

export interface TopAuthor {
  name: string;
  handle: string;
  avatarUrl: string | null;
  tweetCount: number;
  /** Sum of likes + retweets + replies across the author's tweets. */
  engagement: number;
}

export interface TopTag {
  name: string;
  count: number;
}

export interface CollectionAnalysis {
  tweetCount: number;
  authorCount: number;
  tagCount: number;
  threadCount: number;
  totalLikes: number;
  totalRetweets: number;
  totalReplies: number;
  totalEngagement: number;
  avgEngagement: number;
  earliestSaved: string | null;
  latestSaved: string | null;
  topAuthors: TopAuthor[];
  topTags: TopTag[];
  topTweets: Tweet[];
}

export function engagementOf(tweet: Tweet): number {
  return tweet.metricsLikes + tweet.metricsRetweets + tweet.metricsReplies;
}

/** Ranked list of the N most engaging tweets in the collection. */
export function topEngagingTweets(tweets: Tweet[], limit = 5): Tweet[] {
  return [...tweets].sort((a, b) => engagementOf(b) - engagementOf(a)).slice(0, limit);
}

export function analyzeCollection(tweets: Tweet[]): CollectionAnalysis {
  const authorMap = new Map<string, { name: string; handle: string; avatarUrl: string | null; tweetCount: number; engagement: number }>();
  const tagMap = new Map<string, number>();

  let totalLikes = 0;
  let totalRetweets = 0;
  let totalReplies = 0;
  let threadCount = 0;
  let earliest: string | null = null;
  let latest: string | null = null;

  for (const tweet of tweets) {
    totalLikes += tweet.metricsLikes;
    totalRetweets += tweet.metricsRetweets;
    totalReplies += tweet.metricsReplies;
    if (tweet.isThread) threadCount += 1;

    const savedAt = tweet.savedAt || tweet.createdAt;
    if (savedAt) {
      if (!earliest || savedAt < earliest) earliest = savedAt;
      if (!latest || savedAt > latest) latest = savedAt;
    }

    const key = tweet.authorHandle.toLowerCase();
    const author = authorMap.get(key);
    if (author) {
      author.tweetCount += 1;
      author.engagement += engagementOf(tweet);
    } else {
      authorMap.set(key, {
        name: tweet.authorName,
        handle: tweet.authorHandle,
        avatarUrl: tweet.authorAvatarUrl,
        tweetCount: 1,
        engagement: engagementOf(tweet),
      });
    }

    for (const tag of tweet.tags ?? []) {
      tagMap.set(tag.name.toLowerCase(), (tagMap.get(tag.name.toLowerCase()) ?? 0) + 1);
    }
  }

  const totalEngagement = totalLikes + totalRetweets + totalReplies;

  return {
    tweetCount: tweets.length,
    authorCount: authorMap.size,
    tagCount: tagMap.size,
    threadCount,
    totalLikes,
    totalRetweets,
    totalReplies,
    totalEngagement,
    avgEngagement: tweets.length > 0 ? totalEngagement / tweets.length : 0,
    earliestSaved: earliest,
    latestSaved: latest,
    topAuthors: Array.from(authorMap.values())
      .sort((a, b) => b.engagement - a.engagement || b.tweetCount - a.tweetCount)
      .slice(0, 6),
    topTags: Array.from(tagMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count })),
    topTweets: topEngagingTweets(tweets, 5),
  };
}
