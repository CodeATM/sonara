import { apiClient } from "@/services/api-client";
import type {
  Project,
  ProjectCreatePayload,
  ProjectListParams,
  ProjectListResult,
  ProjectOutput,
} from "@/types/projects";

/**
 * The backend wraps all responses in { success, message, data }.
 * This helper unwraps that envelope so service functions work with
 * the actual payload directly (mirrors `services/collections.ts`).
 */
interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

function unwrap<T>(raw: unknown): T {
  if (
    raw !== null &&
    typeof raw === "object" &&
    "data" in (raw as object) &&
    "success" in (raw as object)
  ) {
    return (raw as ApiEnvelope<T>).data;
  }
  return raw as T;
}

export async function createProject(
  payload: ProjectCreatePayload,
): Promise<Project> {
  const response = await apiClient.post<unknown>("/projects", payload);
  const data = unwrap<{ project: Project }>(response.data);
  return data.project;
}

export async function listProjects(
  params: ProjectListParams = {},
): Promise<ProjectListResult> {
  const response = await apiClient.get<unknown>("/projects", {
    params: {
      collectionId: params.collectionId,
      status: params.status,
      page: params.page,
      limit: params.limit,
      sort: params.sort,
    },
  });
  return unwrap<ProjectListResult>(response.data);
}

export async function getProject(id: string): Promise<Project> {
  const response = await apiClient.get<unknown>(`/projects/${id}`);
  const data = unwrap<{ project: Project }>(response.data);
  return data.project;
}

export async function listOutputs(projectId: string): Promise<ProjectOutput[]> {
  const response = await apiClient.get<unknown>(`/projects/${projectId}/outputs`);
  const data = unwrap<{ items: ProjectOutput[] }>(response.data);
  return data.items;
}
