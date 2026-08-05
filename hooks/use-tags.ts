"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "@/services/api-client";
import { queryKeys } from "@/services/query-factory";
import * as TagService from "@/services/tags";
import type {
  Tag,
  TagCreatePayload,
  TagListParams,
  TagListResult,
  TagUpdatePayload,
} from "@/types/tags";

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  return fallback;
}

export function useTags(params: TagListParams = {}) {
  return useQuery({
    queryKey: queryKeys.tags.list(params),
    queryFn: () => TagService.getTags(params),
    placeholderData: (previous) => previous,
  });
}

export function useCreateTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: TagCreatePayload) => TagService.createTag(payload),
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tags.all() });
      const previous = queryClient.getQueriesData<TagListResult>({
        queryKey: queryKeys.tags.all(),
      });

      const optimistic: Tag = {
        id: `temp-${Date.now()}`,
        userId: "",
        name: payload.name,
        usageCount: 0,
        createdAt: new Date().toISOString(),
      };

      queryClient.setQueriesData<TagListResult>(
        { queryKey: queryKeys.tags.all() },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            items: [optimistic, ...old.items],
            pagination: {
              ...old.pagination,
              totalItems: old.pagination.totalItems + 1,
            },
          };
        },
      );

      return { previous };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tags.all() });
      toast.success("Tag created");
    },
    onError: (error, _payload, context) => {
      if (context?.previous) {
        for (const [key, data] of context.previous) {
          queryClient.setQueryData(key, data);
        }
      }
      toast.error(getErrorMessage(error, "Failed to create tag"));
    },
  });
}

export function useUpdateTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: TagUpdatePayload }) =>
      TagService.updateTag(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tags.all() });
      const previous = queryClient.getQueriesData<TagListResult>({
        queryKey: queryKeys.tags.all(),
      });

      queryClient.setQueriesData<TagListResult>(
        { queryKey: queryKeys.tags.all() },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            items: old.items.map((tag) =>
              tag.id === id ? { ...tag, name: payload.name } : tag,
            ),
          };
        },
      );

      return { previous };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tags.all() });
      toast.success("Tag updated");
    },
    onError: (error, _variables, context) => {
      if (context?.previous) {
        for (const [key, data] of context.previous) {
          queryClient.setQueryData(key, data);
        }
      }
      toast.error(getErrorMessage(error, "Failed to update tag"));
    },
  });
}

export function useDeleteTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => TagService.deleteTag(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tags.all() });
      const previous = queryClient.getQueriesData<TagListResult>({
        queryKey: queryKeys.tags.all(),
      });

      queryClient.setQueriesData<TagListResult>(
        { queryKey: queryKeys.tags.all() },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            items: old.items.filter((tag) => tag.id !== id),
            pagination: {
              ...old.pagination,
              totalItems: Math.max(0, old.pagination.totalItems - 1),
            },
          };
        },
      );

      return { previous };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tags.all() });
      toast.success("Tag deleted");
    },
    onError: (error, _id, context) => {
      if (context?.previous) {
        for (const [key, data] of context.previous) {
          queryClient.setQueryData(key, data);
        }
      }
      toast.error(getErrorMessage(error, "Failed to delete tag"));
    },
  });
}
