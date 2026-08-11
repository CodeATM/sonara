import { apiClient } from "@/services/api-client";
import type {
  PodcastQualityReport,
  PodcastScript,
  PodcastScriptResource,
} from "@/types/podcast-scripts";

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

/** PATCH /api/projects/:projectId/podcast-script — optimistic concurrency. */
export async function savePodcastScript(
  projectId: string,
  input: SavePodcastScriptInput,
): Promise<PodcastScriptResource> {
  const response = await apiClient.patch<unknown>(`/projects/${projectId}/podcast-script`, input);
  const data = unwrap<{ podcastScript: PodcastScriptResource }>(response.data);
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

/** POST /api/projects/:projectId/podcast-script/regenerate — re-enqueue script call. */
export async function regeneratePodcastScript(
  projectId: string,
  brief?: string,
): Promise<RegeneratePodcastScriptResult> {
  const response = await apiClient.post<unknown>(`/projects/${projectId}/podcast-script/regenerate`, {
    brief,
  });
  return unwrap<RegeneratePodcastScriptResult>(response.data);
}
