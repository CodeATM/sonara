# Environment Variables — Sonara (dashboard)

How environment variables are classified in this Next.js app, and why.

## Threat model

Next.js inlines any `NEXT_PUBLIC_*` variable into the browser bundle the
instant it is read in client code. A server secret accidentally given that
prefix is shipped to every visitor. So the rule is simple:

> **Only genuinely public data may use a public prefix. Everything else stays
> server-only, with no prefix, accessed only from server-side code.**

Guardrail: `npm run check:env` (enforced via `scripts/check-env-leaks.mjs`)
fails the build-lint step if any unapproved public-prefixed variable or any
`...process.env` / serialized-`process.env` pattern appears in source or env
files.

## CLIENT-SAFE (vetted public, allowlisted in `scripts/check-env-leaks.mjs`)

| Variable              | Purpose                                                    |
| --------------------- | ---------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL` | Public origin of the dashboard (SEO metadata, redirects).  |

Read only through `lib/env.ts` → `schemas/env.ts` (the single validated
reader). **Do not add to this list without review** — public means safe for
any visitor to read.

## SERVER-ONLY (never give a public prefix, never read in client code)

| Variable           | Purpose                                        |
| ------------------ | ---------------------------------------------- |
| `API_PROXY_TARGET` | Upstream URL the `/api/*` rewrite forwards to. |

`API_PROXY_TARGET` is consumed by `next.config.ts` at config/build time on the
server and never appears in client bundles.

## Everything else

The dashboard holds no secrets of its own — all credentials (JWT, database,
AI providers, email, OAuth) live in the backend. See
`Server/docs/ENVIRONMENT.md` and `Server/.env.example`. The dashboard reaches
them only through the same-origin `/api/*` proxy; secrets stop at the server
boundary.

## Checklist for adding a variable

1. Is it a secret or credential? → **Server-only** (no prefix). If the client
   needs it, add a server endpoint that performs the operation and returns
   only the safe result.
2. Is it public config the browser legitimately needs? → Make it
   `NEXT_PUBLIC_*`, add it to `schemas/env.ts`, and to `APPROVED_PUBLIC` in
   `scripts/check-env-leaks.mjs`.
3. Never spread `process.env`, never `JSON.stringify(process.env)`, never
   return config objects from API routes.