import { apiClient } from "./api-client";
import type { WaitlistFormData } from "@/schemas/waitlist";

export interface WaitlistResponse {
  id: string;
  email: string;
  createdAt: string;
}

export async function joinWaitlist(
  data: WaitlistFormData,
): Promise<WaitlistResponse> {
  const res = await apiClient.post<WaitlistResponse>(
    "/api/waitlist",
    data,
    { timeout: 10000 },
  );
  return res.data!;
}
