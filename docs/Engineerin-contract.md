# Client ↔ Backend Contract — AUTH, IDENTITY & TWEETS

Verified contract between the clients (Chrome Extension, Web Dashboard) and the Express backend.
Every field below is validated against the backend Zod schemas. This is the reference
for keeping the clients in lock-step ("no errors" on the wire).

> See `LOGGING.md` for the logging layer, `AUTHENTICATION.md` for the auth design, and
> `IDENTITY_VERIFICATION.md` for the identity platform.

---

## 1. Authentication

### POST `/api/auth/login` (no auth)

Request body (match `loginSchema` — `.strict()`):
```json
{
  "email": "you@studio.com",
  "password": "Secret123",
  "clientType": "extension",
  "deviceName": "Chrome Extension"
}
```
Validation notes: `clientType` must be a `ClientType` enum (`extension`|`dashboard`|`mobile`|`desktop`), default `extension`; `password` min 1; `email` must be valid.

Response `200` — `data`:
```json
{
  "accessToken": "<jwt>",
  "refreshToken": "<opaque>",
  "tokenType": "Bearer",
  "expiresIn": 900,
  "expiresAt": "<iso>",
  "verificationRequired": true,
  "session": { "id": "...", "jti": "...", "clientType": "extension", "deviceName": "Chrome Extension", "expiresAt": "<iso>" },
  "user": { "id": "...", "email": "...", "isActive": true, "isVerified": false, "createdAt": "...", "updatedAt": "...",
            "profile": { "id": "...", "userId": "...", "firstName": null, "lastName": null,
                         "avatarUrl": null, "preferences": null, "createdAt": "...", "updatedAt": "..." } }
}
```
`isVerified` is also present on `user` in `GET /api/auth/me` and `POST /api/auth/refresh` responses. `verificationRequired` is `!user.isVerified` — set `true` on login when the account still needs email verification. A user can verify after login (or right after register) via the identity endpoints below; the account stays usable, but the client should prompt for verification.
Client handling (`background.ts` → `persistAuthPayload`): stores access token, refresh token, `expiresAt`, user, session, backend URL; drops legacy API-key keys.

Errors: `INVALID_CREDENTIALS` (401) — surfaced via `response.error.message|code`.

### POST `/api/auth/refresh` (no auth — uses refresh token)

Request body (match `refreshSchema` — `.strict()`):
```json
{ "refreshToken": "<opaque>" }
```
Response `200` — same shape as login `data` (rotates token). Old refresh token invalidated server-side (<700×). Client overwrites both tokens; the refresh hash is a unique DB index.

### POST `/api/auth/logout` (Bearer) · `GET /api/auth/me` (Bearer)
Bearer header only; no body needed. Logout revokes the current session server-side; the client clears local state regardless of network outcome.

### Session management (Bearer)

| Endpoint | Body | Result |
|----------|------|--------|
| `GET /api/auth/sessions` | — | `data.sessions[]` (id, clientType, deviceName, deviceType, browser, OS, ip, lastActivity, expiresAt, isCurrent) |
| `DELETE /api/auth/sessions/:id` | — | revokes one session; `data.revoked` |
| `POST /api/auth/revoke-session` | `{ "sessionId": "..." }` | same as above (task-contract alias) |
| `POST /api/auth/revoke-all` | — | revokes every session; `data.revokedAll` (alias of `POST /logout-all`) |

---

## 1b. Dashboard transport — httpOnly cookies (same sessions)

The dashboard authenticates through the **same** session store using httpOnly cookies instead of
Bearer tokens. There is no second authentication system — `authMiddleware` resolves the access
token from `Authorization: Bearer` **or** the `tp_access_token` cookie and loads the identical
session row.

### Login / register / refresh for `clientType: "dashboard"`

Request: `POST /api/auth/login` with `{ email, password, clientType: "dashboard", deviceName: "Web Dashboard" }`
(register: adds `firstName`/`lastName`).

Response `200` — `data` does **NOT** contain `accessToken` or `refreshToken`. It contains
`tokenType`, `expiresIn`, `expiresAt`, `verificationRequired`, `session`, and `user` (same shape
as the Bearer response). The browser instead receives three cookies:

| Cookie | Attributes | Purpose |
|--------|-----------|---------|
| `tp_access_token` | httpOnly, SameSite=Lax, `Secure` in prod, Path `/`, TTL 15m | presented to `authMiddleware` |
| `tp_refresh_token` | httpOnly, SameSite=Lax, `Secure` in prod, Path `/api/auth`, TTL 60d | presented to `POST /api/auth/refresh` |
| `tp_csrf` | **not** httpOnly, SameSite=Lax, `Secure` in prod, Path `/` | double-submit CSRF token |

So the refresh token is **never exposed to browser JavaScript** (task security requirement).

### Refresh (cookie-driven)

`POST /api/auth/refresh` with no body — the refresh token comes from the cookie. Rotates the
session and re-issues all three cookies. **This endpoint requires the CSRF header** (below) because
a cookie-authenticated rotation is a state change.

### CSRF requirement for cookie-authenticated mutations

Any mutating request (`POST`/`PUT`/`PATCH`/`DELETE`) authenticated **via cookie** must echo the
`tp_csrf` cookie in the `X-CSRF-Token` header, and (when present) an `Origin`/`Referer` that is
in the allowed-origin list (`APP_URL` + `CORS_ORIGINS`, plus `http://localhost:3000` in dev).
Violations → `403 CSRF_VALIDATION_FAILED` / `CSRF_ORIGIN_MISMATCH`. Bearer-authenticated requests
never receive `tp_csrf`, so they are unaffected. The Sonara dashboard reads the cookie from
`document.cookie` and attaches the header via `services/api-client.ts`.

### Dashboard is same-origin via a proxy rewrite (Vercel → Render)

`Sonara/next.config.ts` rewrites `/api/:path*` to the backend (`API_PROXY_TARGET`, default
`http://localhost:5000`). The browser only ever talks to the dashboard origin, so the cookies stay
same-origin and the backend never needs cross-site CORS for the dashboard.

### CORS

By default the backend reflects any origin (so the Chrome Extension, whose
`chrome-extension://<id>` origin is only known after publishing, keeps working). Set
`CORS_ORIGINS` (comma-separated) on the backend to enforce a strict allow-list.

---

## 2. Identity verification & password reset

All identity endpoints are **public** (no Bearer) and validated by strict Zod schemas. Full design and security invariants: `IDENTITY_VERIFICATION.md`.

Codes are 6 chars from `ABCDEFGHJKMNPQRSTVWXYZ23456789`, valid 15 minutes, single-use, invalidated after 5 failed attempts. Input normalization (trim → uppercase → strip spaces/hyphens) happens server-side, so `"ab c-1 2 3"` is accepted as `ABC123`.

### POST `/api/identity/email-verification` (also `/email-verification/resend`)

Request body: `{ "email": "you@studio.com" }`.

Response `200` — `data`:
```json
{ "issued": true }
```
`issued` is **false** for unknown, inactive, or already-verified accounts — always `200`, never an error, so clients can treat it as "maybe sent". A code is only ever emailed to a real, unverified account.

### POST `/api/identity/email-verification/verify`

Request body: `{ "email": "you@studio.com", "code": "ABC123" }`.

Response `200` — `data`: `{ "verified": true }`. Success also emails the welcome (`DemoWelcome`).

Errors: `VERIFICATION_CODE_INVALID` (400, also for expired/used/missing), `VERIFICATION_TOO_MANY_ATTEMPTS` (400, after 5 failed presentations the code is exhausted), `VERIFICATION_RATE_LIMIT_EXCEEDED` (429).

### POST `/api/identity/forgot-password`

Request body: `{ "email": "you@studio.com" }`. Response `200` — `data`: `{ "issued": boolean }` — always `200` (unless rate-limited); `issued:false` when no account exists, identical to the real-account response so account existence is never revealed.

### POST `/api/identity/forgot-password/verify-code`

Request body: `{ "email": "you@studio.com", "code": "ABC123" }`. Response `200` — `data`: `{ "valid": boolean }` — a boolean, **never a reason**. Consumes attempts like a real reset.

### POST `/api/identity/forgot-password/reset`

Request body: `{ "email": "you@studio.com", "code": "ABC123", "newPassword": "NewPassword123!" }`.

Response `200` — `data`: `{ "reset": true }`. On success all sessions are revoked (the client must clear local tokens and log in again) and a `PasswordChanged` email is sent. Errors as above (generic invalid-code / too-many).

---

## 3. Tweet save

### POST `/api/extension/save-content` (Bearer — router-level `authMiddleware`)

Request body (match `extensionTweetSchema` — `.strict()`). Built by `background.ts` `mapTweetToSavePayload` from a `TweetData`:
```json
{
  "tweetId": "1234567890123456789",
  "text": "full tweet text",
  "authorHandle": "@somebody",
  "authorName": "Some Body",
  "authorAvatarUrl": "https://...",          // optional; only if a valid http(s) URL
  "sourceUrl": "https://x.com/somebody/status/1234",
  "mediaUrls": ["https://..."],               // only valid http(s) URLs; default []
  "metricsLikes": 0,
  "metricsRetweets": 0,
  "metricsReplies": 0,
  "isThread": false,
  "rawMetadata": { "captured_at": "...", "context": "{}", "initial_tags": [], "collector_note": "..." }
}
```

Response `201` — `data` (matches `saveContentController`):
```json
{ "id": "<tweet-row-id>", "tweetId": "<original-tweet-id>", "savedAt": "<iso>" }
```

Client handling (`background.ts` `saveContent` → `api.ts` `syncTweetToBackend`): on `2xx` returns `{ success:true, narrativeId: data.id … }`; on non-`2xx` returns the backend `error.message|code` and does **not** fake success. Duplicate saves → `409 TWEET_ALREADY_EXISTS`.

---

## 4. Client-side hardening (done to guarantee valid requests)

The request builder in `src/background.ts` now coerces every field so it can never fail validation:

| Field | Guarantee |
|-------|-----------|
| `tweetId` | always non-empty (falls back to `tw_<ts>`) |
| `text`   | non-empty + clipped to ≤10000 (falls back to `sourceUrl`) |
| `authorHandle` | `@` + ≥1 and ≤30 chars from `[A-Za-z0-9._]` (invalid chars stripped; `@unknown` fallback) |
| `authorName`   | non-empty + clipped to ≤100 |
| `authorAvatarUrl` | only when it is a valid `http(s)` URL; otherwise omitted |
| `mediaUrls`     | only valid `http(s)` URL strings; otherwise `[]` |
| metrics         | numbers, coerced to `0` when falsy |

## 5. Where things are saved

| Data | Saved to | Location |
|------|----------|----------|
| Auth tokens + user + session | Extension `chrome.storage.local` | `Extension/src/auth/storage.ts` |
| Saved tweet | Postgres `tweets` table (unique `tweet_id`) | `Server/src/controllers/extension/saveContentController.ts` |
| Audit context on log | Request-scoped Pino logger | `Server/src/logger/*`, see `LOGGING.md` |

## 6. Verify end-to-end (local)
1. Start backend: `cd Server && npm run dev` (Neon or local Postgres; `PORT=5000`, `JWT_SECRET` set).
2. Seed a user: `POST /api/auth/register` with email+password.
3. Load the extension unpacked → sign in (popup).
4. Click a tweet's mic icon → runs `POST /api/extension/save-content` with the body above.
5. Confirm in the backend console the structured request log (method, route, requestId) and the 201 with the tweet `data`.