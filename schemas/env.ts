import { z } from "zod";

/**
 * CLIENT-SAFE environment variables ONLY.
 *
 * Next.js inlines any `NEXT_PUBLIC_*` value into the browser bundle the moment
 * it is read in client code. This schema is therefore the single approved
 * allowlist of values that are safe for end users to see and are read from
 * client-side bundles.
 *
 * Anything secret (API keys, database URLs, tokens, proxy targets, credentials)
 * must NEVER carry a `NEXT_PUBLIC_` prefix and must NEVER be added here. Server-
 * only variables stay in `next.config.ts` / `Server/.env.example` and are only
 * ever accessed from server-side code. Keep this list as small as possible.
 */
export const envSchema = z.object({
  /** Public origin of the dashboard (metadata/OAuth redirect building). */
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export type Env = z.infer<typeof envSchema>;