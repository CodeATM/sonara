import { envSchema } from "@/schemas/env";

/**
 * Validated CLIENT-SAFE environment variables.
 *
 * This module (with `schemas/env.ts`) is the ONLY place allowed to read
 * `NEXT_PUBLIC_*`. Values here are inlined into the browser bundle, so every
 * entry is vetted public data — see the schema's allowlist comment.
 *
 * Server-only variables (API keys, database URLs, `API_PROXY_TARGET`, tokens)
 * must never be added here or given a `NEXT_PUBLIC_` prefix. If the client
 * needs a sensitive value, the server must perform the operation instead (via
 * the same-origin `/api/*` proxy) — never ship the secret to the browser.
 */
export const env = envSchema.parse({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NODE_ENV: process.env.NODE_ENV,
});