"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { toast } from "sonner";
import { ApiError } from "@/services/api-client";
import { TweetItem, CollectionItem, mockTweets, mockCollections } from "@/lib/mock-dashboard-data";
import { mapApiTweetToItem } from "@/lib/tweet-mapper";
import { mapApiCollectionToItem } from "@/lib/collection-mapper";
import * as TweetService from "@/services/tweets";
import * as CollectionService from "@/services/collections";
import * as TagService from "@/services/tags";
import { queryKeys } from "@/services/query-factory";
import { getQueryClient } from "@/lib/query-client";

const LEGACY_TWEETS_KEY = "sonara_tweets";
const LEGACY_COLLECTIONS_KEY = "sonara_collections";

export interface WorkspaceState {
  tweets: TweetItem[];
  collections: CollectionItem[];
  isLoading: boolean;
  hydrated: boolean;
  initialized: boolean;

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
  silentRefreshTweets: () => Promise<void>;

  // Collection operations
  createCollection: (
    name: string,
    description: string,
    coverType?: CollectionItem["coverType"],
    coverValue?: string
  ) => string;
  duplicateCollection: (collectionId: string) => void;
  deleteCollection: (collectionId: string) => void;
  updateCollection: (collectionId: string, updates: Partial<CollectionItem>) => void;
  reorderTweets: (collectionId: string, orderedIds: string[]) => void;

  // Lifecycle
  initialize: () => Promise<void>;
}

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

/**
 * Count of optimistic mutations currently awaiting a server response.
 *
 * The live poller must not write while this is non-zero: a poll that lands
 * between the optimistic `set` and the server accepting the change would
 * overwrite the user's action with the pre-mutation state, making the UI
 * flicker back. Skipping the tick costs nothing — the next one lands 10s later
 * with the settled server state.
 */
let pendingMutations = 0;

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => {
      /**
       * Post-mutation reconciliation.
       *
       * Previously this invalidated `queryKeys.tweets.all()`, but no query was
       * ever registered under that key, so it was a no-op: after a favorite or
       * archive the optimistic value stood until the next full page load.
       * Now it refetches the store itself and invalidates collection queries
       * (whose detail payloads embed tweets), so the optimistic write is
       * confirmed against the server promptly.
       */
      const invalidateTweets = () => {
        void get().silentRefreshTweets();
        getQueryClient().invalidateQueries({ queryKey: queryKeys.collections.all() });
      };
      const invalidateCollections = () =>
        getQueryClient().invalidateQueries({ queryKey: queryKeys.collections.all() });
      const invalidateTags = () =>
        getQueryClient().invalidateQueries({ queryKey: queryKeys.tags.all() });

      const loadServerTweets = async () => {
        const [tweetResult, collectionResult] = await Promise.all([
          TweetService.getTweets({ limit: 100 }),
          CollectionService.getCollections({ limit: 100 }),
        ]);
        const nameById = new Map(collectionResult.items.map((c) => [c.publicId ?? c.id, c.name]));
        const apiTweets = tweetResult.items.map((tweet) =>
          mapApiTweetToItem(tweet, (id) => nameById.get(id))
        );
        const apiCollections = collectionResult.items.map(mapApiCollectionToItem);
        // Collections must be synced too — otherwise the demo/mock fallback
        // created below stays on screen after a real (possibly empty) server
        // load, e.g. showing "The Naval Almanac" to a user with no collections.
        set({ tweets: apiTweets, collections: apiCollections });
        return apiTweets;
      };

      /**
       * True when a server snapshot differs from what the UI is showing in a
       * way the user can actually perceive.
       *
       * `timeAgo` is deliberately excluded: it is derived from `Date.now()` on
       * every map, so it changes on literally every poll. Including it would
       * make each tick look like a change and re-render every tweet row in the
       * library forever, with no visible benefit.
       */
      const hasVisibleTweetChange = (next: TweetItem[], current: TweetItem[]) => {
        if (next.length !== current.length) return true;
        const byId = new Map(current.map((t) => [t.id, t]));
        return next.some((tweet) => {
          const prev = byId.get(tweet.id);
          if (!prev) return true;
          return (
            prev.isFavorite !== tweet.isFavorite ||
            prev.isArchived !== tweet.isArchived ||
            prev.collectionId !== tweet.collectionId ||
            prev.content !== tweet.content ||
            prev.capturedAt !== tweet.capturedAt ||
            prev.tags.length !== tweet.tags.length ||
            prev.tags.some((tag, i) => tag !== tweet.tags[i])
          );
        });
      };

      const hasVisibleCollectionChange = (next: CollectionItem[], current: CollectionItem[]) => {
        if (next.length !== current.length) return true;
        const byId = new Map(current.map((c) => [c.id, c]));
        return next.some((col) => {
          const prev = byId.get(col.id);
          return !prev || prev.tweetsCount !== col.tweetsCount;
        });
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
        const prevTweets = get().tweets;
        const prevCollections = get().collections;
        const { nextTweets, nextCollections } = optimistic();

        set({ tweets: nextTweets, collections: nextCollections });

        pendingMutations += 1;
        request()
          .then(() => {
            if (messages.success) toast.success(messages.success);
            invalidate();
          })
          .catch((error: unknown) => {
            set({ tweets: prevTweets, collections: prevCollections });
            toast.error(getErrorMessage(error, messages.error));
          })
          .finally(() => {
            pendingMutations -= 1;
          });
      };

      return {
        tweets: [],
        collections: [],
        isLoading: true,
        hydrated: false,
        initialized: false,

        // ─── Tweet Actions ─────────────────────────────────────────────
        toggleFavorite: (tweetId) => {
          const { tweets, collections } = get();
          const tweet = tweets.find((t) => t.id === tweetId);
          if (!tweet) return;
          const next = !tweet.isFavorite;

          runOptimistic(
            () => ({
              nextTweets: tweets.map((t) => (t.id === tweetId ? { ...t, isFavorite: next } : t)),
              nextCollections: collections,
            }),
            () => (next ? TweetService.favoriteTweet(tweetId) : TweetService.unfavoriteTweet(tweetId)),
            { success: next ? "Added to favorites" : "Removed from favorites", error: "Couldn't update favorite" },
            invalidateTweets
          );
        },

        toggleArchive: (tweetId) => {
          const { tweets, collections } = get();
          const tweet = tweets.find((t) => t.id === tweetId);
          if (!tweet) return;
          const next = !tweet.isArchived;

          runOptimistic(
            () => ({
              nextTweets: tweets.map((t) => (t.id === tweetId ? { ...t, isArchived: next } : t)),
              nextCollections: collections,
            }),
            () => (next ? TweetService.archiveTweet(tweetId) : TweetService.restoreTweet(tweetId)),
            { success: next ? "Tweet archived" : "Tweet restored", error: "Couldn't update archive status" },
            invalidateTweets
          );
        },

        deleteTweet: (tweetId) => {
          const { tweets, collections } = get();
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
        },

        addTweetTags: (tweetId, tagsToAdd) => {
          const { tweets, collections } = get();
          runOptimistic(
            () => ({
              nextTweets: tweets.map((t) =>
                t.id === tweetId ? { ...t, tags: Array.from(new Set([...t.tags, ...tagsToAdd])) } : t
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
        },

        removeTweetTag: (tweetId, tagToRemove) => {
          const { tweets, collections } = get();
          runOptimistic(
            () => ({
              nextTweets: tweets.map((t) =>
                t.id === tweetId ? { ...t, tags: t.tags.filter((tag) => tag !== tagToRemove) } : t
              ),
              nextCollections: collections,
            }),
            async () => {
              const existing = await TagService.getTags({ limit: 100 });
              const tag = existing.items.find(
                (item) => item.name.toLowerCase() === tagToRemove.toLowerCase()
              );
              if (tag) await TweetService.removeTag(tweetId, tag.id);
            },
            { success: "Tag removed", error: "Couldn't remove tag" },
            () => {
              invalidateTweets();
              invalidateTags();
            }
          );
        },

        moveTweetToCollection: (tweetId, collectionId, collectionName) => {
          const { tweets, collections } = get();
          const oldTweet = tweets.find((t) => t.id === tweetId);
          if (!oldTweet) return;

          const oldCollectionId = oldTweet.collectionId;
          const targetName = collectionId ? collectionName ?? "" : "Unorganized";

          runOptimistic(
            () => {
              const updatedTweets = tweets.map((t) =>
                t.id === tweetId ? { ...t, collectionId, collection: targetName } : t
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
        },

        // ─── Bulk Actions ──────────────────────────────────────────────
        bulkAddToCollection: (tweetIds, collectionId, collectionName) => {
          const { tweets, collections } = get();
          const targetName = collectionId ? collectionName ?? "" : "Unorganized";

          runOptimistic(
            () => {
              const updatedTweets = tweets.map((t) =>
                tweetIds.includes(t.id) ? { ...t, collectionId, collection: targetName } : t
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
        },

        bulkApplyTags: (tweetIds, tagsToAdd) => {
          const { tweets, collections } = get();
          runOptimistic(
            () => ({
              nextTweets: tweets.map((t) =>
                tweetIds.includes(t.id) ? { ...t, tags: Array.from(new Set([...t.tags, ...tagsToAdd])) } : t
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
        },

        bulkRemoveTags: (tweetIds, tagsToRemove) => {
          const { tweets, collections } = get();
          runOptimistic(
            () => ({
              nextTweets: tweets.map((t) =>
                tweetIds.includes(t.id) ? { ...t, tags: t.tags.filter((tag) => !tagsToRemove.includes(tag)) } : t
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
        },

        bulkDeleteTweets: (tweetIds) => {
          const { tweets, collections } = get();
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
        },

        bulkArchiveTweets: (tweetIds) => {
          const { tweets, collections } = get();
          runOptimistic(
            () => ({
              nextTweets: tweets.map((t) => (tweetIds.includes(t.id) ? { ...t, isArchived: true } : t)),
              nextCollections: collections,
            }),
            () => TweetService.bulkArchive({ tweetIds }),
            { success: "Tweets archived", error: "Couldn't archive tweets" },
            invalidateTweets
          );
        },

        // ─── Sync ───────────────────────────────────────────────────────
        refreshTweets: async () => {
          try {
            await loadServerTweets();
            toast.success("Tweet library synced");
          } catch (error) {
            toast.error(getErrorMessage(error, "Couldn't sync tweet library"));
          }
        },

        /**
         * Background refresh used by the live poller. Never toasts, never
         * touches `isLoading`, and never writes when the server snapshot is
         * perceptually identical to what is already on screen — otherwise every
         * 10s tick would replace all 100 tweet objects and re-render the whole
         * Library for no visible change.
         */
        silentRefreshTweets: async () => {
          // An optimistic write is in flight; writing now would overwrite the
          // user's own action with pre-mutation state.
          if (pendingMutations > 0) return;

          const [tweetResult, collectionResult] = await Promise.all([
            TweetService.getTweets({ limit: 100 }),
            CollectionService.getCollections({ limit: 100 }),
          ]);

          const nameById = new Map(collectionResult.items.map((c) => [c.publicId ?? c.id, c.name]));
          const apiTweets = tweetResult.items.map((tweet) =>
            mapApiTweetToItem(tweet, (id) => nameById.get(id))
          );
          const apiCollections = collectionResult.items.map(mapApiCollectionToItem);

          const current = get();
          const tweetsChanged = hasVisibleTweetChange(apiTweets, current.tweets);
          const collectionsChanged = hasVisibleCollectionChange(apiCollections, current.collections);
          if (!tweetsChanged && !collectionsChanged) return;

          set({
            ...(tweetsChanged ? { tweets: apiTweets } : {}),
            ...(collectionsChanged ? { collections: apiCollections } : {}),
          });
        },

        // ─── Collection Actions ─────────────────────────────────────────
        createCollection: (
          name,
          description,
          coverType = "pattern",
          coverValue = "gradient-indigo"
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

          set({ collections: [newCol, ...get().collections] });
          return id;
        },

        duplicateCollection: (collectionId) => {
          const { tweets, collections } = get();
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

          const originalTweets = tweets.filter((t) => t.collectionId === collectionId);
          const duplicatedTweets = originalTweets.map((t) => ({
            ...t,
            id: `tweet-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            collectionId: newId,
            collection: duplicate.name,
          }));

          set({ tweets: [...tweets, ...duplicatedTweets], collections: [duplicate, ...collections] });
        },

        deleteCollection: (collectionId) => {
          const { tweets, collections } = get();
          const updatedCollections = collections.filter((c) => c.id !== collectionId);
          const updatedTweets = tweets.map((t) =>
            t.collectionId === collectionId ? { ...t, collectionId: null, collection: "Unorganized" } : t
          );
          set({ tweets: updatedTweets, collections: updatedCollections });
        },

        updateCollection: (collectionId, updates) => {
          const updated = get().collections.map((col) => {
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
          set({ collections: updated });
        },

        reorderTweets: (collectionId, orderedIds) => {
          const { tweets, collections } = get();
          const otherTweets = tweets.filter((t) => t.collectionId !== collectionId);
          const collectionTweets = tweets.filter((t) => t.collectionId === collectionId);
          const sortedCollectionTweets = [...collectionTweets].sort(
            (a, b) => orderedIds.indexOf(a.id) - orderedIds.indexOf(b.id)
          );
          set({ tweets: [...otherTweets, ...sortedCollectionTweets], collections });
        },

        // ─── Lifecycle ──────────────────────────────────────────────────
        initialize: async () => {
          if (get().initialized) return;
          set({ initialized: true, isLoading: true });

          // Seed from the legacy pre-Zustand keys once, or fall back to mocks.
          if (get().tweets.length === 0 && get().collections.length === 0) {
            try {
              const storedTweets =
                typeof window !== "undefined" ? localStorage.getItem(LEGACY_TWEETS_KEY) : null;
              const storedCollections =
                typeof window !== "undefined" ? localStorage.getItem(LEGACY_COLLECTIONS_KEY) : null;

              set({
                tweets: storedTweets ? JSON.parse(storedTweets) : mockTweets,
                collections: storedCollections ? JSON.parse(storedCollections) : mockCollections,
              });

              if (typeof window !== "undefined") {
                localStorage.removeItem(LEGACY_TWEETS_KEY);
                localStorage.removeItem(LEGACY_COLLECTIONS_KEY);
              }
            } catch (e) {
              console.error("Failed to load workspace cache:", e);
              set({ tweets: mockTweets, collections: mockCollections });
            }
          }

          try {
            await loadServerTweets();
          } catch {
            // Unauthenticated or offline: keep the cached snapshot.
          } finally {
            set({ isLoading: false });
          }
        },
      };
    },
    {
      name: "sonara.workspace",
      skipHydration: true,
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : (undefined as unknown as Storage)
      ),
      partialize: (state) => ({ tweets: state.tweets, collections: state.collections }),
      onRehydrateStorage: () => () => {
        useWorkspaceStore.setState({ hydrated: true });
      },
    }
  )
);
