import { apiClient } from "@/services/api-client";
import type { DashboardStats } from "@/types/analytics";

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

export async function getDashboardStats(): Promise<DashboardStats> {
  const response = await apiClient.get<unknown>("/dashboard/stats");
  return unwrap<DashboardStats>(response.data);
}
