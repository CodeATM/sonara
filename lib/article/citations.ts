/**
 * Shared citation resolution — the read-mode preview and the export pipeline
 * both list the tweets referenced by a draft, so resolving them lives here.
 */
import type { ArticleDraft } from "@/types/articles";
import type { Tweet } from "@/types/tweets";

export interface Citation {
  id: string;
  title: string;
  source: string;
  url: string | null;
}

/** Resolve every source reference in the draft against the collection's tweets. */
export function resolveCitations(draft: ArticleDraft, tweets: Tweet[]): Citation[] {
  const ids = new Set<string>();
  for (const section of draft.sections) {
    for (const block of section.blocks) {
      for (const id of block.sourceIds ?? []) ids.add(id);
      if (block.sourceId) ids.add(block.sourceId);
    }
  }

  const byId = new Map<string, Tweet>();
  const byPublicId = new Map<string, Tweet>();
  for (const tweet of tweets) {
    byId.set(tweet.id, tweet);
    byPublicId.set(tweet.publicId, tweet);
  }

  const citations: Citation[] = [];
  let ordinal = 1;
  for (const id of ids) {
    const tweet = byId.get(id) ?? byPublicId.get(id);
    if (!tweet) continue;
    citations.push({
      id: String(ordinal++),
      title: tweet.authorName,
      source: `@${tweet.authorHandle} — ${tweet.text}`,
      url: tweet.sourceUrl || null,
    });
  }
  return citations;
}
