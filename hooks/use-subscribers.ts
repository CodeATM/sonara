"use client";

import { useQuery } from "@tanstack/react-query";
import * as SubscriberService from "@/services/subscribers";

export function useAudience() {
  return useQuery({
    queryKey: ["sonara", "subscribers", "audience"],
    queryFn: SubscriberService.getAudience,
    // Gracefully handle missing endpoint — return empty result
    retry: false,
  });
}
