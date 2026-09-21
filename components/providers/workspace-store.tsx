"use client";

/**
 * Compatibility shim. The workspace state now lives in a Zustand store at
 * `@/stores/workspace-store`; this module re-exports the hook so existing
 * imports keep working during the migration.
 */
export { useWorkspaceStore } from "@/stores/workspace-store";
export type { WorkspaceState } from "@/stores/workspace-store";
