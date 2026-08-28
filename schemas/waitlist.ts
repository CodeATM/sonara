import { z } from "zod";

export const waitlistSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
});

export type WaitlistFormData = z.infer<typeof waitlistSchema>;
