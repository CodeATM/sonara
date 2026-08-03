"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import * as AuthService from "@/services/auth";
import type { AuthUser } from "@/types/auth";

const AUTH_QUERY_KEY = ["auth", "me"] as const;

export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery<AuthUser | null>({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      try {
        return await AuthService.getMe();
      } catch {
        return null;
      }
    },
    staleTime: Infinity,
    retry: false,
  });

  const logout = async () => {
    try {
      await AuthService.logout();
    } finally {
      queryClient.clear();
      router.push("/login");
    }
  };

  return { user: user ?? null, isLoading, logout };
}
