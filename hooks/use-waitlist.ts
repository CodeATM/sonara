import { useMutation } from "@tanstack/react-query";
import { joinWaitlist } from "@/services/waitlist";
import type { WaitlistFormData } from "@/schemas/waitlist";

export function useJoinWaitlist() {
  return useMutation({
    mutationFn: (data: WaitlistFormData) => joinWaitlist(data),
  });
}
