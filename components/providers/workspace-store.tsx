"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "@/services/api-client";
import { TweetItem, CollectionItem, mockTweets, mockCollections } from "@/lib/mock-dashboard-data";
import { mapApiTweetToItem } from "@/lib/tweet-mapper";
import * as TweetService from "@/services/tweets";
import * as CollectionService from "@/services/collections";
import * as TagService from "@/services/tags";
import { queryKeys } from "@/services/query-factory";

interface WorkspaceContextProps {
  tweets: TweetItem[];
  collections: CollectionItem[];
  isLoading: boolean;

  // Tweet operations
  toggleFavorite: (tweetId: string) => void;
  toggleArchive: (tweetId: string) => void;
  deleteTweet: (tweetId: string) => void;
  addTweetTags: (tweetId: string, tags: string[]) => void;
  removeTweetTag: (tweetId: string, tag: string) => void;
  moveTweetToCollection: (tweetId: string, collectionId: string | null, collectionName?: string) => void;

  // Bulk operations
  bulkAddToCollection: (tweetIds: string[], collectionId: string | null, collectionName?: string) => void;
  bulkApplyTags: (tweetIds: string[], tags: string[]) => void;
  bulkRemoveTags: (tweetIds: string[], tags: string[]) => void;
  bulkDeleteTweets: (tweetIds: string[]) => void;
  bulkArchiveTweets: (tweetIds: string[]) => void;

  // Sync
  refreshTweets: () => Promise<void>;

  // Collection operations
  createCollection: (name: string, description: string, coverType?: CollectionItem["coverType"], coverValue?: string) => string;
  duplicateCollection: (collectionId: string) => void;
  deleteCollection: (collectionId: string) => void;
  updateCollection: (collectionId: string, updates: Partial<CollectionItem>) => void;
  reorderTweets: (collectionId: string, orderedIds: string[]) => void;
  generatePodcast: (collectionId: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextProps | undefined>(undefined);

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  return fallback;
}

/**
 * Maps free-text tag names to their existing tag IDs. Tags must be created
 * first (via the "My Tags" manager) — unknown names are silently skipped so
 * applying a tag to a tweet never creates a tag.
 */
async function resolveTagIds(tagNames: string[]): Promise<string[]> {
  if (tagNames.length === 0) return [];
  const existing = await TagService.getTags({ limit: 100 });
  const byName = new Map(existing.items.map((tag) => [tag.name.toLowerCase(), tag.id]));
  return tagNames
    .map((name) => byName.get(name.trim().toLowerCase()))
    .filter((id): id is string => Boolean(id));
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [tweets, setTweets] = useState<TweetItem[]>([]);
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  const loadServerTweets = async () => {
    const [tweetResult, collectionResult] = await Promise.all([
      TweetService.getTweets({ limit: 100 }),
      CollectionService.getCollections({ limit: 100 }),
    ]);
    const nameById = new Map(collectionResult.items.map((c) => [c.publicId ?? c.id, c.name]));
    const apiTweets = tweetResult.items.map((tweet) =>
      mapApiTweetToItem(tweet, (id) => nameById.get(id))
    );
    setTweets(apiTweets);
    localStorage.setItem("sonara_tweets", JSON.stringify(apiTweets));
    return apiTweets;
  };

  // Instant paint from the local cache, then reconcile with the server.
  useEffect(() => {
    let cancelled = false;

    const hydrate = async () => {
      try {
        const storedTweets = localStorage.getItem("sonara_tweets");
        const storedCollections = localStorage.getItem("sonara_collections");

        if (storedTweets) {
          setTweets(JSON.parse(storedTweets));
        } else {
          setTweets(mockTweets);
          localStorage.setItem("sonara_tweets", JSON.stringify(mockTweets));
        }

        if (storedCollections) {
          setCollections(JSON.parse(storedCollections));
        } else {
          setCollections(mockCollections);
          localStorage.setItem("sonara_collections", JSON.stringify(mockCollections));
        }
      } catch (e) {
        console.error("Failed to load workspace cache:", e);
        setTweets(mockTweets);
        setCollections(mockCollections);
      }

      try {
        await loadServerTweets();
      } catch (e) {
        // Unauthenticated or offline: keep the cached snapshot.
        if (!cancelled) setIsLoading(false);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    hydrate();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Helper to persist state
  const saveState = (updatedTweets: TweetItem[], updatedCollections: CollectionItem[]) => {
    try {
      localStorage.setItem("sonara_tweets", JSON.stringify(updatedTweets));
      localStorage.setItem("sonara_collections", JSON.stringify(updatedCollections));
    } catch (e) {
      console.error("Failed to save workspace store:", e);
    }
  };

  /**
   * Apply an optimistic UI change, fire the API request, then roll back on
   * failure. `optimistic` returns the next tweets+collections snapshot.
   */
  const runOptimistic = (
    optimistic: () => { nextTweets: TweetItem[]; nextCollections: CollectionItem[] },
    request: () => Promise<unknown>,
    messages: { success?: string; error: string },
    invalidate: () => void
  ) => {
    const prevTweets = tweets;
    const prevCollections = collections;
    const { nextTweets, nextCollections } = optimistic();

    setTweets(nextTweets);
    setCollections(nextCollections);
    saveState(nextTweets, nextCollections);

    request()
      .then(() => {
        if (messages.success) toast.success(messages.success);
        invalidate();
      })
      .catch((error: unknown) => {
        setTweets(prevTweets);
        setCollections(prevCollections);
        saveState(prevTweets, prevCollections);
        toast.error(getErrorMessage(error, messages.error));
      });
  };

  const invalidateTweets = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.tweets.all() });
  const invalidateCollections = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.collections.all() });
  const invalidateTags = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.tags.all() });

  // ─── Tweet Actions ───────────────────────────────────────────────────

  const toggleFavorite = (tweetId: string) => {
    const tweet = tweets.find((t) => t.id === tweetId);
    if (!tweet) return;
    const next = !tweet.isFavorite;

    runOptimistic(
      () => ({
        nextTweets: tweets.map((t) =>
          t.id === tweetId ? { ...t, isFavorite: next } : t
        ),
        nextCollections: collections,
      }),
      () => (next ? TweetService.favoriteTweet(tweetId) : TweetService.unfavoriteTweet(tweetId)),
      { success: next ? "Added to favorites" : "Removed from favorites", error: "Couldn't update favorite" },
      invalidateTweets
    );
  };

  const toggleArchive = (tweetId: string) => {
    const tweet = tweets.find((t) => t.id === tweetId);
    if (!tweet) return;
    const next = !tweet.isArchived;

    runOptimistic(
      () => ({
        nextTweets: tweets.map((t) =>
          t.id === tweetId ? { ...t, isArchived: next } : t
        ),
        nextCollections: collections,
      }),
      () => (next ? TweetService.archiveTweet(tweetId) : TweetService.restoreTweet(tweetId)),
      { success: next ? "Tweet archived" : "Tweet restored", error: "Couldn't update archive status" },
      invalidateTweets
    );
  };

  const deleteTweet = (tweetId: string) => {
    const tweet = tweets.find((t) => t.id === tweetId);
    if (!tweet) return;

    runOptimistic(
      () => {
        const updatedTweets = tweets.filter((t) => t.id !== tweetId);
        const updatedCollections = collections.map((col) =>
          tweet.collectionId && (col.publicId ?? col.id) === tweet.collectionId
            ? { ...col, tweetsCount: Math.max(0, col.tweetsCount - 1) }
            : col
        );
        return { nextTweets: updatedTweets, nextCollections: updatedCollections };
      },
      () => TweetService.deleteTweet(tweetId),
      { success: "Tweet deleted", error: "Couldn't delete tweet" },
      () => {
        invalidateTweets();
        invalidateCollections();
      }
    );
  };

  const addTweetTags = (tweetId: string, tagsToAdd: string[]) => {
    runOptimistic(
      () => ({
        nextTweets: tweets.map((t) =>
          t.id === tweetId
            ? { ...t, tags: Array.from(new Set([...t.tags, ...tagsToAdd])) }
            : t
        ),
        nextCollections: collections,
      }),
      async () => {
        const tagIds = await resolveTagIds(tagsToAdd);
        if (tagIds.length > 0) await TweetService.assignTags(tweetId, { tagIds });
      },
      { success: "Tags added", error: "Couldn't add tags" },
      () => {
        invalidateTweets();
        invalidateTags();
      }
    );
  };

  const removeTweetTag = (tweetId: string, tagToRemove: string) => {
    runOptimistic(
      () => ({
        nextTweets: tweets.map((t) =>
          t.id === tweetId
            ? { ...t, tags: t.tags.filter((tag) => tag !== tagToRemove) }
            : t
        ),
        nextCollections: collections,
      }),
      async () => {
        const existing = await TagService.getTags({ limit: 100 });
        const tag = existing.items.find((item) => item.name.toLowerCase() === tagToRemove.toLowerCase());
        if (tag) await TweetService.removeTag(tweetId, tag.id);
      },
      { success: "Tag removed", error: "Couldn't remove tag" },
      () => {
        invalidateTweets();
        invalidateTags();
      }
    );
  };

  const moveTweetToCollection = (
    tweetId: string,
    collectionId: string | null,
    collectionName?: string
  ) => {
    const oldTweet = tweets.find((t) => t.id === tweetId);
    if (!oldTweet) return;

    const oldCollectionId = oldTweet.collectionId;
    const targetName = collectionId ? collectionName ?? "" : "Unorganized";

    runOptimistic(
      () => {
        const updatedTweets = tweets.map((t) =>
          t.id === tweetId
            ? { ...t, collectionId, collection: targetName }
            : t
        );

        const updatedCollections = collections.map((col) => {
          if (collectionId && (col.publicId ?? col.id) === collectionId && oldCollectionId !== collectionId) {
            return { ...col, tweetsCount: col.tweetsCount + 1 };
          }
          if (oldCollectionId && (col.publicId ?? col.id) === oldCollectionId && oldCollectionId !== collectionId) {
            return { ...col, tweetsCount: Math.max(0, col.tweetsCount - 1) };
          }
          return col;
        });

        return { nextTweets: updatedTweets, nextCollections: updatedCollections };
      },
      () =>
        collectionId
          ? TweetService.addCollections(tweetId, { collectionIds: [collectionId] })
          : oldCollectionId
            ? TweetService.removeCollection(tweetId, oldCollectionId)
            : Promise.resolve(),
      { success: collectionId ? "Added to collection" : "Removed from collection", error: "Couldn't update collection" },
      invalidateCollections
    );
  };

  // ─── Bulk Actions ────────────────────────────────────────────────────

  const bulkAddToCollection = (
    tweetIds: string[],
    collectionId: string | null,
    collectionName?: string
  ) => {
    const targetName = collectionId ? collectionName ?? "" : "Unorganized";

    runOptimistic(
      () => {
        const updatedTweets = tweets.map((t) =>
          tweetIds.includes(t.id)
            ? { ...t, collectionId, collection: targetName }
            : t
        );

        const updatedCollections = collections.map((col) => {
          const addedCount = tweetIds.filter((id) => {
            const t = tweets.find((x) => x.id === id);
            return t && t.collectionId !== collectionId && collectionId === (col.publicId ?? col.id);
          }).length;
          const removedCount = tweetIds.filter((id) => {
            const t = tweets.find((x) => x.id === id);
            return t && t.collectionId === (col.publicId ?? col.id) && collectionId !== (col.publicId ?? col.id);
          }).length;
          if (addedCount > 0 || removedCount > 0) {
            return { ...col, tweetsCount: Math.max(0, col.tweetsCount + addedCount - removedCount) };
          }
          return col;
        });

        return { nextTweets: updatedTweets, nextCollections: updatedCollections };
      },
      async () => {
        if (collectionId) {
          await TweetService.bulkAddCollections({ tweetIds, collectionIds: [collectionId] });
        } else {
          const oldIds = Array.from(new Set(
            tweets.filter((t) => tweetIds.includes(t.id)).map((t) => t.collectionId).filter(Boolean) as string[]
          ));
          if (oldIds.length > 0) {
            await TweetService.bulkRemoveCollections({ tweetIds, collectionIds: oldIds });
          }
        }
      },
      { success: collectionId ? "Added to collection" : "Removed from collections", error: "Couldn't update collections" },
      invalidateCollections
    );
  };

  const bulkApplyTags = (tweetIds: string[], tagsToAdd: string[]) => {
    runOptimistic(
      () => ({
        nextTweets: tweets.map((t) =>
          tweetIds.includes(t.id)
            ? { ...t, tags: Array.from(new Set([...t.tags, ...tagsToAdd])) }
            : t
        ),
        nextCollections: collections,
      }),
      async () => {
        const tagIds = await resolveTagIds(tagsToAdd);
        if (tagIds.length > 0) await TweetService.bulkAssignTags({ tweetIds, tagIds });
      },
      { success: "Tags added", error: "Couldn't add tags" },
      () => {
        invalidateTweets();
        invalidateTags();
      }
    );
  };

  const bulkRemoveTags = (tweetIds: string[], tagsToRemove: string[]) => {
    runOptimistic(
      () => ({
        nextTweets: tweets.map((t) =>
          tweetIds.includes(t.id)
            ? { ...t, tags: t.tags.filter((tag) => !tagsToRemove.includes(tag)) }
            : t
        ),
        nextCollections: collections,
      }),
      async () => {
        const existing = await TagService.getTags({ limit: 100 });
        const tagIds = existing.items
          .filter((tag) => tagsToRemove.some((name) => name.toLowerCase() === tag.name.toLowerCase()))
          .map((tag) => tag.id);
        if (tagIds.length > 0) {
          await TweetService.bulkRemoveTags({ tweetIds, tagIds });
        }
      },
      { success: "Tags removed", error: "Couldn't remove tags" },
      () => {
        invalidateTweets();
        invalidateTags();
      }
    );
  };

  const bulkDeleteTweets = (tweetIds: string[]) => {
    runOptimistic(
      () => {
        const updatedTweets = tweets.filter((t) => !tweetIds.includes(t.id));
        const updatedCollections = collections.map((col) => {
          const deletedFromCol = tweets.filter(
            (t) => tweetIds.includes(t.id) && t.collectionId === (col.publicId ?? col.id)
          ).length;
          return { ...col, tweetsCount: Math.max(0, col.tweetsCount - deletedFromCol) };
        });
        return { nextTweets: updatedTweets, nextCollections: updatedCollections };
      },
      () => TweetService.bulkDelete({ tweetIds }),
      { success: "Tweets deleted", error: "Couldn't delete tweets" },
      () => {
        invalidateTweets();
        invalidateCollections();
      }
    );
  };

  const bulkArchiveTweets = (tweetIds: string[]) => {
    runOptimistic(
      () => ({
        nextTweets: tweets.map((t) =>
          tweetIds.includes(t.id) ? { ...t, isArchived: true } : t
        ),
        nextCollections: collections,
      }),
      () => TweetService.bulkArchive({ tweetIds }),
      { success: "Tweets archived", error: "Couldn't archive tweets" },
      invalidateTweets
    );
  };

  // ─── Sync ────────────────────────────────────────────────────────────

  const refreshTweets = async () => {
    try {
      await loadServerTweets();
      toast.success("Tweet library synced");
    } catch (error) {
      toast.error(getErrorMessage(error, "Couldn't sync tweet library"));
    }
  };

  // ─── Collection Actions ───────────────────────────────────────────────

  const createCollection = (
    name: string,
    description: string,
    coverType: CollectionItem["coverType"] = "pattern",
    coverValue: string = "gradient-indigo"
  ) => {
    const id = `col-${Date.now()}`;
    const newCol: CollectionItem = {
      id,
      name,
      description,
      coverType,
      coverValue,
      tweetsCount: 0,
      updatedAt: "Created just now",
      updatedAtTime: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      status: "planning",
      tags: [],
      authors: [],
      notes: `Notes for ${name}:\nStart organizing ideas here...`,
      aiSummary: "AI Summary will appear here after tweets are curated.",
      scriptOutline: "### Section 1: Intro\n- Introduction summary\n\n### Section 2: Discussion\n- Main details\n\n### Section 3: Summary\n- Conclusion",
      podcastSettings: {
        voice: "Serena - Natural & Warm",
        music: "None",
        duration: "10-15 mins",
        language: "English",
        style: "Conversational",
      },
      generationHistory: [],
    };

    const updated = [newCol, ...collections];
    updateTweetsAndCollections(tweets, updated);
    return id;
  };

  const duplicateCollection = (collectionId: string) => {
    const original = collections.find((c) => c.id === collectionId);
    if (!original) return;

    const newId = `col-${Date.now()}`;
    const duplicate: CollectionItem = {
      ...original,
      id: newId,
      name: `${original.name} Copy`,
      createdAt: new Date().toISOString(),
      updatedAt: "Created just now",
      updatedAtTime: new Date().toISOString(),
      generationHistory: [],
    };

    // Duplicate tweets belonging to the collection
    const originalTweets = tweets.filter((t) => t.collectionId === collectionId);
    const duplicatedTweets = originalTweets.map((t) => ({
      ...t,
      id: `tweet-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      collectionId: newId,
      collection: duplicate.name,
    }));

    updateTweetsAndCollections([...tweets, ...duplicatedTweets], [duplicate, ...collections]);
  };

  const deleteCollection = (collectionId: string) => {
    const updatedCollections = collections.filter((c) => c.id !== collectionId);

    // Orphan tweets
    const updatedTweets = tweets.map((t) =>
      t.collectionId === collectionId
        ? { ...t, collectionId: null, collection: "Unorganized" }
        : t
    );

    updateTweetsAndCollections(updatedTweets, updatedCollections);
  };

  const updateCollection = (collectionId: string, updates: Partial<CollectionItem>) => {
    const updated = collections.map((col) => {
      if (col.id === collectionId) {
        return {
          ...col,
          ...updates,
          updatedAt: "Updated just now",
          updatedAtTime: new Date().toISOString(),
        };
      }
      return col;
    });
    updateTweetsAndCollections(tweets, updated);
  };

  const reorderTweets = (collectionId: string, orderedIds: string[]) => {
    // We order the actual global array so that tweets belonging to this collection appear in the sorted sequence.
    const otherTweets = tweets.filter((t) => t.collectionId !== collectionId);
    const collectionTweets = tweets.filter((t) => t.collectionId === collectionId);

    // Sort collection tweets based on the orderedIds mapping
    const sortedCollectionTweets = [...collectionTweets].sort((a, b) => {
      const idxA = orderedIds.indexOf(a.id);
      const idxB = orderedIds.indexOf(b.id);
      return idxA - idxB;
    });

    // Merge back
    updateTweetsAndCollections([...otherTweets, ...sortedCollectionTweets], collections);
  };

  const generatePodcast = (collectionId: string) => {
    const col = collections.find((c) => c.id === collectionId);
    if (!col) return;

    // Phase 1: Set state to generating
    const updated = collections.map((c) => {
      if (c.id === collectionId) {
        return {
          ...c,
          status: "generating" as const,
          updatedAt: "Generating audio...",
          updatedAtTime: new Date().toISOString(),
        };
      }
      return c;
    });
    setCollections(updated);

    // Phase 2: Mock a delayed generation completion (3 seconds)
    setTimeout(() => {
      setCollections((prevCols) => {
        return prevCols.map((c) => {
          if (c.id === collectionId) {
            const genId = `gen-${Date.now()}`;
            const newHistoryItem = {
              id: genId,
              filename: `${c.name.toLowerCase().replace(/[^a-z0-9]/g, "_")}_podcast.mp3`,
              duration: c.podcastSettings?.duration || "12:15",
              date: new Date().toISOString(),
              status: "completed" as const,
              url: "/audio/mock-podcast.mp3",
            };

            const updatedHistory = [newHistoryItem, ...(c.generationHistory || [])];

            const newCol = {
              ...c,
              status: "ready" as const,
              updatedAt: "Generated just now",
              updatedAtTime: new Date().toISOString(),
              generationHistory: updatedHistory,
              aiSummary: c.aiSummary || `This podcast covers the curated tweets in "${c.name}", offering custom insights structured around: ${c.tags.join(", ") || "general topics"}.`,
            };

            // Persist to local storage inside the timeout state updating loop
            try {
              const currentTweets = JSON.parse(localStorage.getItem("sonara_tweets") || "[]");
              const currentCollections = JSON.parse(localStorage.getItem("sonara_collections") || "[]");
              const nextCols = currentCollections.map((colItem: CollectionItem) =>
                colItem.id === collectionId ? newCol : colItem
              );
              localStorage.setItem("sonara_collections", JSON.stringify(nextCols));
            } catch (err) {
              console.error(err);
            }

            return newCol;
          }
          return c;
        });
      });
    }, 3000);
  };

  const updateTweetsAndCollections = (
    newTweets: TweetItem[],
    newCollections: CollectionItem[]
  ) => {
    setTweets(newTweets);
    setCollections(newCollections);
    saveState(newTweets, newCollections);
  };

  return (
    <WorkspaceContext.Provider
      value={{
        tweets,
        collections,
        isLoading,
        toggleFavorite,
        toggleArchive,
        deleteTweet,
        addTweetTags,
        removeTweetTag,
        moveTweetToCollection,
        bulkAddToCollection,
        bulkApplyTags,
        bulkRemoveTags,
        bulkDeleteTweets,
        bulkArchiveTweets,
        refreshTweets,
        createCollection,
        duplicateCollection,
        deleteCollection,
        updateCollection,
        reorderTweets,
        generatePodcast,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspaceStore() {
  const context = useContext(WorkspaceContext);
  if (context === undefined) {
    throw new Error("useWorkspaceStore must be used within a WorkspaceProvider");
  }
  return context;
}
