"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "@/services/api-client";
import { queryKeys } from "@/services/query-factory";
import * as ProjectService from "@/services/projects";
import type { ProjectCreatePayload, ProjectListParams } from "@/types/projects";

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
