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
    list: (filters: Record<string, unknown>) => [...queryKeys.podcasts.all(), "list", filters] as const,
    detail: (id: string) => [...queryKeys.podcasts.all(), "detail", id] as const,
  },
  media: {
    all: () => [...queryKeys.all, "media"] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.media.all(), "list", filters] as const,
    detail: (id: string) => [...queryKeys.media.all(), "detail", id] as const,
  },
};
