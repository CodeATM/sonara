/**
 * Centralized query key factory for predictable, type-safe TanStack Query key management
 */
export const queryKeys = {
  all: ["sonara"] as const,
  system: () => [...queryKeys.all, "system"] as const,
  health: () => [...queryKeys.system(), "health"] as const,
  user: () => [...queryKeys.all, "user"] as const,
  profile: () => [...queryKeys.user(), "profile"] as const,
  settings: () => [...queryKeys.user(), "settings"] as const,
  podcasts: {
    all: () => [...queryKeys.all, "podcasts"] as const,
    list: (filters: object) => [...queryKeys.podcasts.all(), "list", filters] as const,
    detail: (id: string) => [...queryKeys.podcasts.all(), "detail", id] as const,
  },
  media: {
    all: () => [...queryKeys.all, "media"] as const,
    list: (filters: object) => [...queryKeys.media.all(), "list", filters] as const,
    detail: (id: string) => [...queryKeys.media.all(), "detail", id] as const,
  },
  tweets: {
    all: () => [...queryKeys.all, "tweets"] as const,
    list: (filters: object) => [...queryKeys.tweets.all(), "list", filters] as const,
    detail: (id: string) => [...queryKeys.tweets.all(), "detail", id] as const,
  },
  tags: {
    all: () => [...queryKeys.all, "tags"] as const,
    list: (filters: object) => [...queryKeys.tags.all(), "list", filters] as const,
    detail: (id: string) => [...queryKeys.tags.all(), "detail", id] as const,
  },
  collections: {
    all: () => [...queryKeys.all, "collections"] as const,
    list: (filters: object) => [...queryKeys.collections.all(), "list", filters] as const,
    detail: (id: string) => [...queryKeys.collections.all(), "detail", id] as const,
  },
};
