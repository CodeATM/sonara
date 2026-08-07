"use client";

import { useQuery } from "@tanstack/react-query";
import { getDashboardStats } from "@/services/analytics";
import { queryKeys } from "@/services/query-factory";

export function useDashboardAnalytics() {
  return useQuery({
    queryKey: queryKeys.dashboard.stats(),
    queryFn: getDashboardStats,
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  });
}