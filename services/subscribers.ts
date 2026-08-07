/**
 * Subscriber / Audience service.
 * Clean typed boundary — integrates with /api/subscribers when the endpoint exists.
 * TanStack Query hooks are in hooks/use-subscribers.ts.
 */
import { fetchClient } from "@/services/api-client";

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

export async function getAudience(): Promise<SubscriberListResult> {
  return fetchClient<SubscriberListResult>("/subscribers/audience");
}

export async function sendTestEmail(payload: SendTestEmailPayload): Promise<void> {
  await fetchClient<void>("/subscribers/send-test", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
