import { apiClient } from "@/services/api-client";
import type {
  PodcastQualityReport,
  PodcastScript,
  PodcastScriptResource,
} from "@/types/podcast-scripts";
import type {
  PodcastStudioRegenerationScope,
  PodcastStudioResource,
  PodcastStudioScript,
  PodcastStudioVersionsResult,
} from "@/types/podcast-studio";

/**
 * Podcast Script service — current episode-script API.
 *
 * The backend wraps every response in { success, message, data }; these
 * helpers unwrap the envelope (same pattern as `services/articles.ts`).
 */
interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

function unwrap<T>(raw: unknown): T {
  return (raw as ApiEnvelope<T>).data;
}

export interface SavePodcastScriptInput {
  documentVersion: number;
  content: PodcastScript;
}

/** GET /api/projects/:projectId/podcast-script — `null` when none exists yet. */
export async function getPodcastScript(projectId: string): Promise<PodcastScriptResource | null> {
  const response = await apiClient.get<unknown>(`/projects/${projectId}/podcast-script`);
  const data = unwrap<{ podcastScript: PodcastScriptResource | null }>(response.data);
  return data.podcastScript;
}

/**
 * GET — the SAME row, cast to the studio (v2) resource. The backend stores one
 * row per project whose `content` is v1 or v2; callers that dispatch by
 * `content.version` read through the studio-typed projection.
 */
export async function getPodcastStudioScript(
  projectId: string,
): Promise<PodcastStudioResource | null> {
  const response = await apiClient.get<unknown>(`/projects/${projectId}/podcast-script`);
  const data = unwrap<{ podcastScript: PodcastStudioResource | null }>(response.data);
  return data.podcastScript;
}

/** PATCH /api/projects/:projectId/podcast-script — optimistic concurrency. */
export async function savePodcastScript(
  projectId: string,
  input: SavePodcastScriptInput,
): Promise<PodcastScriptResource> {
  const response = await apiClient.patch<unknown>(`/projects/${projectId}/podcast-script`, input);
  const data = unwrap<{ podcastScript: PodcastScriptResource }>(response.data);
  return data.podcastScript;
}

export interface SavePodcastStudioScriptInput {
  documentVersion: number;
  content: PodcastStudioScript;
}

/**
 * PATCH — the studio editor persists the canonical v2 script. Same endpoint as
 * v1; the backend dispatches the normalizer on `content.version`.
 */
export async function savePodcastStudioScript(
  projectId: string,
  input: SavePodcastStudioScriptInput,
): Promise<PodcastStudioResource> {
  const response = await apiClient.patch<unknown>(`/projects/${projectId}/podcast-script`, input);
  const data = unwrap<{ podcastScript: PodcastStudioResource }>(response.data);
  return data.podcastScript;
}

/** POST /api/projects/:projectId/podcast-script/validate — deterministic quality pass. */
export async function validatePodcastScript(
  projectId: string,
): Promise<{ report: PodcastQualityReport; podcastScript: PodcastScriptResource }> {
  const response = await apiClient.post<unknown>(`/projects/${projectId}/podcast-script/validate`);
  const data = unwrap<{ report: PodcastQualityReport; podcastScript: PodcastScriptResource }>(
    response.data,
  );
  return data;
}

export interface RegeneratePodcastScriptResult {
  generation: {
    id: string;
    status: string;
    errorMessage?: string | null;
  };
  reused: boolean;
  podcastScript: PodcastScriptResource;
}

export interface RegeneratePodcastScriptInput {
  projectId: string;
  brief?: string;
  /** Targeted regeneration scope — only honored for `podcast.script.v2` rows. */
  scope?: PodcastStudioRegenerationScope;
}

/** POST /api/projects/:projectId/podcast-script/regenerate — re-enqueue script call. */
export async function regeneratePodcastScript(
  input: RegeneratePodcastScriptInput,
): Promise<RegeneratePodcastScriptResult> {
  const response = await apiClient.post<unknown>(
    `/projects/${input.projectId}/podcast-script/regenerate`,
    {
      brief: input.brief?.trim() ? input.brief.trim() : undefined,
      scope: input.scope,
    },
  );
  return unwrap<RegeneratePodcastScriptResult>(response.data);
}

/** GET /api/projects/:projectId/podcast-script/versions — v2 run history, newest first. */
export async function listPodcastScriptVersions(
  projectId: string,
): Promise<PodcastStudioVersionsResult> {
  const response = await apiClient.get<unknown>(`/projects/${projectId}/podcast-script/versions`);
  return unwrap<PodcastStudioVersionsResult>(response.data);
}

/** POST /api/projects/:projectId/podcast-script/materialize — re-run completion hook for orphaned generations. */
export async function materializePodcastScript(
  projectId: string,
): Promise<PodcastScriptResource> {
  const response = await apiClient.post<unknown>(`/projects/${projectId}/podcast-script/materialize`);
  const data = unwrap<{ podcastScript: PodcastScriptResource }>(response.data);
  return data.podcastScript;
}

/** POST — same endpoint, cast to the studio (v2) resource. */
export async function materializePodcastStudioScript(
  projectId: string,
): Promise<PodcastStudioResource> {
  const response = await apiClient.post<unknown>(`/projects/${projectId}/podcast-script/materialize`);
  const data = unwrap<{ podcastScript: PodcastStudioResource }>(response.data);
  return data.podcastScript;
}
