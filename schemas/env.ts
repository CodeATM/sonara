import { z } from "zod";

export const envSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().default("Sonara Dashboard"),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  // Deprecated — the dashboard always calls the same-origin /api proxy. Kept
  // optional so removing it from env files is safe; set it to a full origin
  // ONLY if you deliberately bypass the proxy (not recommended).
  NEXT_PUBLIC_API_URL: z.string().url().optional(),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export type Env = z.infer<typeof envSchema>;
