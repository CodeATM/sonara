"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "@/services/api-client";
import { queryKeys } from "@/services/query-factory";
import * as ProjectService from "@/services/projects";
import type {
  Project,
  ProjectCreatePayload,
  ProjectListParams,
  ProjectUpdatePayload,
} from "@/types/projects";

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  return fallback;
}

export function useProjects(params: ProjectListParams = {}) {
  return useQuery({
    queryKey: queryKeys.projects.list(params),
    queryFn: () => ProjectService.listProjects(params),
    placeholderData: (previous) => previous,
  });
}

export function useProject(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.projects.detail(id ?? ""),
    queryFn: () => {
      if (!id) throw new Error("Missing project id");
      return ProjectService.getProject(id);
    },
    enabled: Boolean(id),
    placeholderData: (previous) => previous,
  });
}

export function useProjectOutputs(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.projects.outputs(id ?? ""),
    queryFn: () => {
      if (!id) throw new Error("Missing project id");
      return ProjectService.listOutputs(id);
    },
    enabled: Boolean(id),
    placeholderData: (previous) => previous,
  });
}

export function useCreateProject(collectionId?: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProjectCreatePayload) =>
      ProjectService.createProject(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all() });
      if (collectionId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.collections.projects(collectionId),
        });
      }
      toast.success("Project created");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to create project"));
    },
  });
}

export function useUpdateProject(projectId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProjectUpdatePayload) =>
      ProjectService.updateProject(projectId ?? "", payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all() });
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.detail(updated.publicId),
      });
      if (updated.collectionId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.collections.projects(updated.collectionId),
        });
      }
      toast.success("Project updated");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to update project"));
    },
  });
}

/**
 * Shared lifecycle mutation for the dedicated project status endpoints
 * (complete / archive / reopen). The status change invalidates the project,
 * its list, and the owning collection so every surface reflects the new state.
 */
function useLifecycleMutation(
  projectId: string | undefined,
  mutationFn: (id: string) => Promise<Project>,
  successMessage: string,
  failureMessage: string,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => mutationFn(projectId ?? ""),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all() });
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.detail(updated.publicId),
      });
      if (updated.collectionId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.collections.projects(updated.collectionId),
        });
      }
      toast.success(successMessage);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, failureMessage));
    },
  });
}

export function useCompleteProject(projectId: string | undefined) {
  return useLifecycleMutation(
    projectId,
    ProjectService.completeProject,
    "Project marked as complete",
    "Failed to mark project complete",
  );
}

export function useArchiveProject(projectId: string | undefined) {
  return useLifecycleMutation(
    projectId,
    ProjectService.archiveProject,
    "Project archived",
    "Failed to archive project",
  );
}

export function useReopenProject(projectId: string | undefined) {
  return useLifecycleMutation(
    projectId,
    ProjectService.reopenProject,
    "Project reopened",
    "Failed to reopen project",
  );
}
