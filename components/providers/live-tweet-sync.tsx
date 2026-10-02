"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useVisibleInterval, LIVE_REFRESH_INTERVAL_MS } from "@/lib/live-refresh";
import { useWorkspaceStore } from "@/stores/workspace-store";
import { queryKeys } from "@/services/query-factory";
import { AUTH_QUERY_KEY } from "@/hooks/use-auth";

/**
 * Keeps every tweet surface in the dashboard live.
 *
 * Tweets are added out-of-band by the browser extension
 * (`POST /api/extension/save-content`), so an already-open dashboard has no
 * local signal that something changed. The server exposes no SSE/WebSocket
 * channel, so polling is the only mechanism available.
 *
 * Tweet data is split across two independent caches, and both must be
 * refreshed or one side stays stale:
 *
 *  - Zustand (`workspace-store`) — backs the Library and dashboard home.
 *  - React Query (`collections.*`) — backs the collection detail page and all
 *    four project workspaces (article, newsletter, podcast, thread), whose
 *    payloads embed tweets.
 *
 * Mounted once in RootProvider; polls only while the tab is visible.
 */
export function LiveTweetSync() {
  const queryClient = useQueryClient();
  const silentRefreshTweets = useWorkspaceStore((s) => s.silentRefreshTweets);

  // Read the auth cache rather than calling `useAuth`, which owns the
  // session-expiry redirect. We only need "is there a session?"; polling while
  // signed out would just 401 every 10s.
  const authUser = queryClient.getQueryData(AUTH_QUERY_KEY);
  const signedIn = Boolean(authUser);

  const refresh = React.useCallback(() => {
    void silentRefreshTweets();
    void queryClient.invalidateQueries({ queryKey: queryKeys.collections.all() });
  }, [queryClient, silentRefreshTweets]);

  useVisibleInterval(refresh, LIVE_REFRESH_INTERVAL_MS);

  if (!signedIn) return null;
  return null;
}