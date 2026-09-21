"use client";

import { useBreadcrumbStore } from "@/stores/breadcrumb-store";

export { useBreadcrumbStore } from "@/stores/breadcrumb-store";

/**
 * Compatibility shim. Breadcrumb labels now live in a Zustand store at
 * `@/stores/breadcrumb-store`; this hook is kept so existing imports keep
 * working during the migration.
 */
export function useSetBreadcrumbLabel() {
  return useBreadcrumbStore((state) => state.setLabel);
}
