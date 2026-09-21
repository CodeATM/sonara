"use client";

import * as React from "react";
import { useWorkspaceStore } from "@/stores/workspace-store";

/**
 * Hydrates persisted Zustand stores and kicks off their one-time initialization
 * on the client. Mounted once inside RootProvider, after QueryProvider so the
 * query-client singleton is available to store actions.
 */
export function StoreHydrator() {
  React.useEffect(() => {
    let cancelled = false;
    void (async () => {
      await useWorkspaceStore.persist.rehydrate();
      if (cancelled) return;
      await useWorkspaceStore.getState().initialize();
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
