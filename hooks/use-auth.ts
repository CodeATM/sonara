"use client";

import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import * as AuthService from "@/services/auth";
import { ApiError } from "@/services/api-client";
import type { AuthUser } from "@/types/auth";

const AUTH_QUERY_KEY = ["auth", "me"] as const;

// Several consumers mount `useAuth` at once (dashboard + shell). Debounce the
// redirect so multiple listeners firing in the same tick show one toast.
let sessionExpiredHandledAt = 0;

export function useAuth() {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery<AuthUser | null>({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      try {
        return await AuthService.getMe();
      } catch (error) {
        // Only a definitive 401/403 means "logged out". Transient failures
        // (network blips, 5xx) rethrow so React Query retries and keeps the
        // previously-known user instead of flashing the login gate.
        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
          return null;
        }
        throw error;
      }
    },
    staleTime: 5 * 60_000,
    retry: 3,
    placeholderData: (previous) => previous,
  });

  // One session-expired listener shared by every mounted consumer. The api-client
  // only emits this when the refresh endpoint definitively rejects the session,
  // so it never fires on a transient network failure.
  useEffect(() => {
    const onSessionExpired = () => {
      if (pathname?.startsWith("/login") || pathname?.startsWith("/register")) return;
      if (Date.now() - sessionExpiredHandledAt < 5_000) return;
      sessionExpiredHandledAt = Date.now();
      // Expire the middleware's presence cookie so a dead session doesn't
      // cause a login ↔ dashboard redirect loop once we land on /login.
      document.cookie = "tp_session=; Max-Age=0; Path=/";
      queryClient.clear();
      toast.error("Your session expired. Please sign in again.");
      router.replace("/login");
    };
    window.addEventListener("tp:session-expired", onSessionExpired);
    return () => window.removeEventListener("tp:session-expired", onSessionExpired);
  }, [pathname, queryClient, router]);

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
