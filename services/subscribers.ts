/**
 * Subscriber / Audience service.
 * Clean typed boundary — integrates with /api/subscribers when the endpoint exists.
 * TanStack Query hooks are in hooks/use-subscribers.ts.
 */
import { apiClient } from "@/services/api-client";

export interface AudienceSegment {
  id: string;
  name: string;
  subscriberCount: number;
  description?: string;
}

export interface SubscriberListResult {
  segments: AudienceSegment[];
  totalSubscribers: number;
}

export interface SendTestEmailPayload {
  to: string;
  subject: string;
  previewText: string;
  html: string;
}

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

export async function getAudience(): Promise<SubscriberListResult> {
  const response = await apiClient.get<unknown>("/subscribers/audience");
  return unwrap<SubscriberListResult>(response.data);
}

export async function sendTestEmail(payload: SendTestEmailPayload): Promise<void> {
  await apiClient.post<unknown>("/subscribers/send-test", payload);
}
