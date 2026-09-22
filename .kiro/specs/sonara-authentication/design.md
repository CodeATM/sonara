# Design Document: Sonara Authentication

## Overview

The Sonara Authentication feature provides a complete, production-ready authentication flow for the Sonara dashboard application. It covers sign-in, sign-up, forgot password, and password reset pages — each fully themed with the Sonara Design System, supporting both Dark (default) and Light themes via `next-themes`, with no hardcoded colours anywhere in the implementation.

The feature integrates with the existing Next.js App Router architecture, leverages the established `apiClient`, `react-hook-form` + `zod` validation stack, and consumes only existing `shadcn/ui` components from `components/ui/`. Authentication state is managed via HTTP-only cookies set by the API; the client stores no tokens in `localStorage`.

---

## Architecture

### High-Level System Diagram

```mermaid
graph TD
    Browser["Browser (Next.js)"] -->|"unauthenticated request"| Middleware["middleware.ts\n(route guard)"]
    Middleware -->|"redirect"| AuthPages["(auth) Route Group\n/login · /register · /forgot-password · /reset-password"]
    Middleware -->|"allow"| Dashboard["(dashboard) Route Group\n/dashboard/**"]

    AuthPages --> AuthForms["Auth Form Components\nLoginForm · RegisterForm\nForgotPasswordForm · ResetPasswordForm"]
    AuthForms --> AuthService["services/auth.ts\n(API calls via apiClient)"]
    AuthService --> API["Backend API\n/auth/login · /auth/register\n/auth/forgot-password · /auth/reset-password\n/auth/logout · /auth/me"]
    API -->|"Set-Cookie: session"| Browser

    AuthForms --> ZodSchemas["schemas/auth.ts\n(zod validation)"]
    AuthForms --> ReactHookForm["react-hook-form"]
    Dashboard --> AuthHook["hooks/use-auth.ts\n(session + logout)"]
    AuthHook --> AuthService
```

### Route Structure

```mermaid
graph LR
    App["app/"] --> AuthGroup["(auth)/\nlayout.tsx"]
    App --> DashboardGroup["(dashboard)/\nlayout.tsx"]
    AuthGroup --> Login["login/\npage.tsx"]
    AuthGroup --> Register["register/\npage.tsx"]
    AuthGroup --> ForgotPwd["forgot-password/\npage.tsx"]
    AuthGroup --> ResetPwd["reset-password/\npage.tsx"]
    DashboardGroup --> DashIndex["page.tsx"]
```

### Auth Flow — Sign In

```mermaid
sequenceDiagram
    participant U as User
    participant F as LoginForm
    participant S as AuthService
    participant API as Backend API
    participant R as Next.js Router

    U->>F: Enter email + password, submit
    F->>F: zod.parse(loginSchema) — client validation
    alt validation fails
        F-->>U: Inline field errors (no API call)
    else validation passes
        F->>S: login(credentials)
        S->>API: POST /auth/login
        alt success
            API-->>S: 200 { user } + Set-Cookie: session
            S-->>F: AuthUser
            F->>R: router.push('/dashboard')
        else 401 invalid credentials
            API-->>S: 401 { message }
            S-->>F: throws ApiError(401)
            F-->>U: "Invalid email or password" form error
        else 429 rate limited
            API-->>S: 429 { message }
            S-->>F: throws ApiError(429)
            F-->>U: "Too many attempts — try again later"
        end
    end
```

### Auth Flow — Password Reset

```mermaid
sequenceDiagram
    participant U as User
    participant FP as ForgotPasswordForm
    participant RP as ResetPasswordForm
    participant S as AuthService
    participant API as Backend API

    U->>FP: Enter email, submit
    FP->>S: requestPasswordReset(email)
    S->>API: POST /auth/forgot-password
    API-->>S: 200 (always, to prevent enumeration)
    S-->>FP: success
    FP-->>U: "Check your email" confirmation state

    Note over U,API: User clicks link in email → /reset-password?token=xxx

    U->>RP: Enter new password + confirm, submit
    RP->>RP: zod.parse(resetPasswordSchema) — passwords match
    RP->>S: resetPassword(token, newPassword)
    S->>API: POST /auth/reset-password
    alt success
        API-->>S: 200
        S-->>RP: success
        RP-->>U: Toast "Password updated" → redirect /login
    else token expired / invalid
        API-->>S: 400 { message }
        S-->>RP: throws ApiError(400)
        RP-->>U: "Reset link expired" error + link back to /forgot-password
    end
```

---

## Components and Interfaces

### Auth Route Group Layout

**Purpose**: Wraps all auth pages with a centred, full-viewport layout using the Sonara background token. Prevents authenticated users from accessing auth pages.

**File**: `app/(auth)/layout.tsx`

**Interface**:
```typescript
interface AuthLayoutProps {
  children: React.ReactNode
}
```

**Responsibilities**:
- Render `bg-background min-h-screen` full-screen container
- Optionally show the Sonara wordmark / logo in the top-left corner
- Server component — no auth check needed here (middleware handles redirect)

---

### LoginForm Component

**Purpose**: Handles email/password sign-in with full validation, loading, and error states.

**File**: `components/auth/login-form.tsx`

**Interface**:
```typescript
interface LoginFormProps {
  className?: string
}
```

**Responsibilities**:
- Render email + password fields using `Input` from `components/ui/input`
- Render "Remember me" checkbox
- Show/hide password toggle button (icon-only, `.sr-only` label)
- Display "Forgot password?" link to `/forgot-password`
- Submit via `useLoginMutation` hook; show `Button isLoading` spinner state
- Display field-level and form-level error messages using `muted-foreground` / `error` tokens
- Link to `/register` at the bottom

---

### RegisterForm Component

**Purpose**: Handles new user registration with name, email, and password confirmation.

**File**: `components/auth/register-form.tsx`

**Interface**:
```typescript
interface RegisterFormProps {
  className?: string
}
```

**Responsibilities**:
- Fields: full name, email, password, confirm password
- Password strength indicator (visual bar, semantic colour tokens: `error`, `warning`, `success`)
- Display API errors (e.g., "Email already in use")
- Link to `/login` for existing users

---

### ForgotPasswordForm Component

**Purpose**: Two-state component — input state (email field) and success state (confirmation message).

**File**: `components/auth/forgot-password-form.tsx`

**Interface**:
```typescript
interface ForgotPasswordFormProps {
  className?: string
}

type ForgotPasswordState = "idle" | "loading" | "success" | "error"
```

**Responsibilities**:
- Email field + submit button
- On success: replace form with confirmation UI (envelope icon + message)
- On error: display error alert using `Alert` component from `components/ui/alert`
- "Back to sign in" link

---

### ResetPasswordForm Component

**Purpose**: Handles the password reset with token validation and new password entry.

**File**: `components/auth/reset-password-form.tsx`

**Interface**:
```typescript
interface ResetPasswordFormProps {
  token: string        // from URL search params
  className?: string
}
```

**Responsibilities**:
- New password + confirm password fields
- Token passed from page as prop (extracted via `useSearchParams`)
- On invalid/expired token: render error state with link back to `/forgot-password`
- On success: toast notification + `router.push('/login')`

---

### AuthCard Component

**Purpose**: Reusable card wrapper for all auth forms — consistent layout, branding header, and visual elevation.

**File**: `components/auth/auth-card.tsx`

**Interface**:
```typescript
interface AuthCardProps {
  title: string
  description?: string
  children: React.ReactNode
  className?: string
}
```

**Responsibilities**:
- Render `Card` from `components/ui/card` with `bg-card border-border` tokens
- Logo + product name above card (outside card, above it)
- Title as `text-foreground font-semibold text-xl`
- Description as `text-muted-foreground text-sm`

---

### PasswordInput Component

**Purpose**: Input variant with show/hide password toggle, built on top of the existing `Input` primitive.

**File**: `components/auth/password-input.tsx`

**Interface**:
```typescript
interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  showStrengthIndicator?: boolean
}
```

**Responsibilities**:
- Wraps `Input` with an absolutely positioned eye/eye-off toggle button
- When `showStrengthIndicator` is true, renders 4-segment strength bar below
- Strength computed from password value: length, uppercase, lowercase, number, special char

---

## Data Models

### AuthUser

```typescript
interface AuthUser {
  id: string
  email: string
  name: string
  avatarUrl?: string
  createdAt: string
}
```

### LoginCredentials

```typescript
interface LoginCredentials {
  email: string
  password: string
  rememberMe?: boolean
}
```

### RegisterPayload

```typescript
interface RegisterPayload {
  name: string
  email: string
  password: string
}
```

### ForgotPasswordPayload

```typescript
interface ForgotPasswordPayload {
  email: string
}
```

### ResetPasswordPayload

```typescript
interface ResetPasswordPayload {
  token: string
  password: string
}
```

### AuthSession (server-side cookie, opaque to client)

```typescript
// Not stored in JS — HTTP-only cookie set by API
// Client reads session indirectly via /auth/me endpoint
interface AuthSession {
  userId: string
  expiresAt: string
}
```

---

## Algorithmic Pseudocode

### Login Submission Algorithm

```pascal
PROCEDURE handleLoginSubmit(formData: LoginFormValues)
  INPUT: formData { email, password, rememberMe }
  OUTPUT: void (side effects: navigation, error state)

  SEQUENCE
    // Step 1: Validate (handled by react-hook-form + zod before this runs)
    ASSERT isValid(formData) = true

    // Step 2: Set loading state
    setSubmitting(true)
    clearFormError()

    // Step 3: Call API
    TRY
      user ← authService.login({
        email: formData.email.toLowerCase().trim(),
        password: formData.password,
        rememberMe: formData.rememberMe
      })

      // Step 4: Navigate on success
      router.push('/dashboard')

    CATCH error: ApiError
      IF error.status = 401 THEN
        setFormError("Invalid email or password.")
      ELSE IF error.status = 429 THEN
        setFormError("Too many attempts. Please wait before trying again.")
      ELSE IF error.status >= 500 THEN
        setFormError("Something went wrong. Please try again.")
      ELSE
        setFormError(error.message)
      END IF

    FINALLY
      setSubmitting(false)
    END TRY
  END SEQUENCE
END PROCEDURE
```

**Preconditions:**
- `formData.email` is a valid email string (non-empty, RFC 5322 format)
- `formData.password` is a non-empty string
- Network is available
- The dashboard's `apiClient` targets the same-origin `/api/*` proxy (the Next rewrite forwards to the backend); there is deliberately no `NEXT_PUBLIC_API_URL`

**Postconditions:**
- On success: user is navigated to `/dashboard`; session cookie is set by server
- On failure: appropriate form error is displayed; user remains on login page
- `isSubmitting` is always reset to `false` regardless of outcome (FINALLY block)

**Loop Invariants:** N/A

---

### Password Strength Calculation Algorithm

```pascal
FUNCTION calculatePasswordStrength(password: string): StrengthResult
  INPUT: password — raw password string
  OUTPUT: { score: 0..4, label: string, colour: SemanticToken }

  SEQUENCE
    IF password.length = 0 THEN
      RETURN { score: 0, label: "", colour: "muted" }
    END IF

    score ← 0

    // Criterion 1: Length ≥ 8
    IF password.length >= 8 THEN
      score ← score + 1
    END IF

    // Criterion 2: Contains uppercase letter
    IF password MATCHES /[A-Z]/ THEN
      score ← score + 1
    END IF

    // Criterion 3: Contains digit
    IF password MATCHES /[0-9]/ THEN
      score ← score + 1
    END IF

    // Criterion 4: Contains special character
    IF password MATCHES /[^a-zA-Z0-9]/ THEN
      score ← score + 1
    END IF

    MATCH score WITH
      | 0..1 → RETURN { score, label: "Weak",   colour: "error"   }
      | 2    → RETURN { score, label: "Fair",   colour: "warning" }
      | 3    → RETURN { score, label: "Good",   colour: "primary" }
      | 4    → RETURN { score, label: "Strong", colour: "success" }
    END MATCH
  END SEQUENCE
END FUNCTION
```

**Preconditions:**
- `password` is a string (may be empty)

**Postconditions:**
- Returns a `StrengthResult` with score in range [0, 4]
- `colour` is always a valid semantic token name (never a raw hex value)
- Empty password always returns score 0

---

### Route Guard Middleware Algorithm

```pascal
PROCEDURE middleware(request: NextRequest): NextResponse
  INPUT: request — incoming HTTP request
  OUTPUT: NextResponse (allow, redirect, or next)

  SEQUENCE
    path ← request.nextUrl.pathname
    sessionCookie ← request.cookies.get('session')

    isAuthRoute ← path MATCHES /^\/(login|register|forgot-password|reset-password)/
    isPublicRoute ← path MATCHES /^\/(api\/|_next\/|favicon\.ico)/

    IF isPublicRoute THEN
      RETURN NextResponse.next()
    END IF

    IF isAuthRoute AND sessionCookie EXISTS THEN
      // Already authenticated — redirect away from auth pages
      RETURN NextResponse.redirect('/dashboard')
    END IF

    IF NOT isAuthRoute AND NOT sessionCookie EXISTS THEN
      // Protected route without session — redirect to login
      redirectUrl ← '/login?callbackUrl=' + encodeURIComponent(path)
      RETURN NextResponse.redirect(redirectUrl)
    END IF

    RETURN NextResponse.next()
  END SEQUENCE
END PROCEDURE
```

**Preconditions:**
- `request` is a valid `NextRequest`
- `session` cookie name matches what the API sets

**Postconditions:**
- Unauthenticated users accessing `/dashboard/**` are redirected to `/login`
- Authenticated users accessing `/login`, `/register` etc. are redirected to `/dashboard`
- Public routes (`_next/`, `api/`, static assets) are never redirected
- `callbackUrl` is URL-encoded to prevent open redirect

---

### Auth Service Functions with Formal Specifications

```typescript
// services/auth.ts

async function login(credentials: LoginCredentials): Promise<AuthUser>
```

**Preconditions:**
- `credentials.email` is a non-empty, valid email string
- `credentials.password` is a non-empty string

**Postconditions:**
- On success (200): returns `AuthUser`; server sets HTTP-only `session` cookie
- On failure: throws `ApiError` with appropriate `.status` code
- Never stores credentials or tokens in `localStorage` or `sessionStorage`

---

```typescript
async function register(payload: RegisterPayload): Promise<AuthUser>
```

**Preconditions:**
- `payload.name` is a non-empty string, 2–80 chars
- `payload.email` is a valid, unique email
- `payload.password` passes minimum strength requirements (score ≥ 2)

**Postconditions:**
- On success (201): returns `AuthUser`; session cookie set
- On conflict (409): throws `ApiError(409)` — "Email already in use"

---

```typescript
async function requestPasswordReset(email: string): Promise<void>
```

**Preconditions:**
- `email` is a valid email string

**Postconditions:**
- Always returns void (200) regardless of whether email exists — prevents enumeration
- No sensitive data leaked in response

---

```typescript
async function resetPassword(payload: ResetPasswordPayload): Promise<void>
```

**Preconditions:**
- `payload.token` is a non-empty string from URL query param
- `payload.password` passes minimum strength requirements

**Postconditions:**
- On success (200): void; old session cookies invalidated server-side
- On expired/invalid token (400): throws `ApiError(400)`
- On success: caller navigates to `/login`

---

```typescript
async function logout(): Promise<void>
```

**Preconditions:** Session cookie exists

**Postconditions:**
- Server clears `session` cookie
- Client navigated to `/login`
- React Query cache cleared via `queryClient.clear()`

---

## Zod Validation Schemas

```typescript
// schemas/auth.ts

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional().default(false),
})

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().email("Enter a valid email address"),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[0-9]/, "Must contain a number"),
  confirmPassword: z.string(),
}).refine(
  (data) => data.password === data.confirmPassword,
  { message: "Passwords do not match", path: ["confirmPassword"] }
)

const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email address"),
})

const resetPasswordSchema = z.object({
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[0-9]/, "Must contain a number"),
  confirmPassword: z.string(),
}).refine(
  (data) => data.password === data.confirmPassword,
  { message: "Passwords do not match", path: ["confirmPassword"] }
)
```

---

## Example Usage

```typescript
// app/(auth)/login/page.tsx
import { LoginForm } from "@/components/auth/login-form"
import { AuthCard } from "@/components/auth/auth-card"

export default function LoginPage() {
  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to your Sonara account"
    >
      <LoginForm />
    </AuthCard>
  )
}
```

```typescript
// hooks/use-auth.ts — consuming the auth hook
const { user, isLoading, logout } = useAuth()

if (isLoading) return <Spinner />
if (!user) redirect('/login')
```

```typescript
// Middleware usage — automatic, no consumer code needed
// middleware.ts sits at project root, Next.js picks it up automatically
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Login schema rejects all invalid emails

*For any* string that does not satisfy RFC 5322 email format, passing it as the `email` field to `loginSchema.safeParse` SHALL return `success === false`.

**Validates: Requirements 8.1**

### Property 2: Register schema rejects all mismatched passwords

*For any* pair of strings where `password !== confirmPassword`, passing them to `registerSchema.safeParse` SHALL return `success === false`.

**Validates: Requirements 8.3**

### Property 3: Password strength score is bounded

*For any* string input, `calculatePasswordStrength` SHALL return a score that is an integer in the range [0, 4].

**Validates: Requirements 7.2**

### Property 4: Password strength is monotonically non-decreasing

*For any* password string, adding any one of the four strength criteria (length ≥ 8, uppercase letter, digit, special character) SHALL never decrease the score returned by `calculatePasswordStrength`.

**Validates: Requirements 7.3**

### Property 5: Middleware redirects all unauthenticated requests to login

*For any* HTTP request without a session cookie that targets a protected route, THE Middleware SHALL produce a redirect response whose location begins with `/login`.

**Validates: Requirements 5.1**

### Property 6: Middleware redirects all authenticated requests away from auth pages

*For any* HTTP request with a valid session cookie that targets an auth route, THE Middleware SHALL produce a redirect response to `/dashboard`.

**Validates: Requirements 5.2**

### Property 7: Middleware callbackUrl is always URL-encoded

*For any* protected route path string (including paths with special characters, spaces, or query strings), the `callbackUrl` value appended to the `/login` redirect SHALL be a URL-encoded representation of the original path.

**Validates: Requirements 5.4**

### Property 8: Forgot password response shape is identical for all emails

*For any* email string (whether registered or not), the shape of the response from `AuthService.requestPasswordReset` SHALL be identical — no field in the response reveals whether the email is registered.

**Validates: Requirements 3.3, 3.5**

### Property 9: Reset password expired token renders error state, not crash

*For any* token value that the API rejects with status 400, THE ResetPasswordForm SHALL render the error state UI and SHALL NOT throw an unhandled exception.

**Validates: Requirements 4.4**

### Property 10: Logout always clears the React Query cache

*For any* call to `AuthService.logout`, after the call completes, `queryClient.getQueryCache().getAll()` SHALL return an empty array.

**Validates: Requirements 10.3**

---

## Error Handling

### Scenario 1: Network Failure

**Condition**: `fetch()` throws (offline, DNS failure, timeout)
**Response**: `ApiError` with status 0 or wrapped `TypeError`; form displays generic "Something went wrong. Check your connection."
**Recovery**: User can retry the form submission

### Scenario 2: Invalid Credentials (401)

**Condition**: Email/password do not match any account
**Response**: Form-level error message; fields are not cleared (user can correct typo)
**Recovery**: User corrects credentials; "Forgot password?" link prominently available

### Scenario 3: Rate Limiting (429)

**Condition**: Too many failed login attempts
**Response**: Form-level error with retry guidance; submit button disabled for 30s if `Retry-After` header present
**Recovery**: Wait period expires; user retries

### Scenario 4: Email Already Registered (409)

**Condition**: Registration with existing email
**Response**: Form-level error "An account with this email already exists. Sign in instead?" with link to `/login`
**Recovery**: User follows link or uses different email

### Scenario 5: Expired Reset Token (400)

**Condition**: `/reset-password?token=xxx` where token is expired or already used
**Response**: Form replaced with error state UI (not a toast); "Request a new link" button navigates to `/forgot-password`
**Recovery**: User requests fresh reset email

### Scenario 6: Server Error (5xx)

**Condition**: Any 500–599 response from API
**Response**: Generic error message via sonner toast (not inline) — "Something went wrong on our end. Try again."
**Recovery**: User can retry; error is non-fatal to the page

---

## Testing Strategy

### Unit Testing Approach

Test all zod schemas with valid and invalid inputs:
- `loginSchema` — valid login, missing email, invalid email format, empty password
- `registerSchema` — valid registration, passwords mismatch, short password, missing uppercase, missing number
- `forgotPasswordSchema` — valid, invalid email
- `resetPasswordSchema` — matching passwords, mismatched passwords, weak password

Test `calculatePasswordStrength()` with all boundary inputs:
- Empty string → score 0
- 7 chars, no other criteria → score 0
- 8 chars only → score 1
- 8 chars + uppercase → score 2
- Full criteria → score 4

### Property-Based Testing Approach

**Property Test Library**: fast-check

Properties to test with fast-check:
- Any string that fails `z.string().email()` must fail `loginSchema`
- Any pair where `password !== confirmPassword` must fail `registerSchema`
- `calculatePasswordStrength` score is always in [0, 4]
- Adding characters to a password never decreases strength score
- Middleware redirect target for unauthenticated requests always starts with `/login`

### Integration Testing Approach

- `LoginForm` renders, accepts input, calls `authService.login()` on submit (mock service)
- `LoginForm` displays error when `authService.login()` rejects with 401
- `ForgotPasswordForm` transitions to success state after successful API call
- `ResetPasswordForm` renders error state when mounted with expired token
- Middleware correctly redirects unauthenticated requests to `/login?callbackUrl=...`

---

## Performance Considerations

- Auth pages are **not** pre-rendered with user-specific data — static shells with client-side form state, so they benefit from Next.js static generation
- `useAuth` hook uses React Query with `staleTime: Infinity` for session data — `/auth/me` is called once on mount, not on every page visit
- `next-themes` `disableTransitionOnChange` is already set in `ThemeProvider` — prevents flash of unstyled content on theme toggle
- The `(auth)` route group is a separate layout subtree — no sidebar/navbar shell is loaded for auth pages, keeping the JS bundle minimal

---

## Security Considerations

- **No tokens in localStorage/sessionStorage**: Session managed entirely via HTTP-only cookies set by the API
- **CSRF protection**: API must set `SameSite=Lax` (or `Strict`) on the session cookie; the `fetchClient` sends `Content-Type: application/json` which triggers CORS preflight for cross-origin requests
- **Open redirect prevention**: Middleware URL-encodes `callbackUrl`; the app only follows `callbackUrl` values that start with `/` (internal paths only)
- **Email enumeration prevention**: `requestPasswordReset` returns 200 regardless of whether the email exists
- **Rate limiting**: The UI respects `429` responses and surfaces guidance; actual rate limiting enforced server-side
- **Password visibility toggle**: Toggle is client-side only; password never transmitted over non-HTTPS in production
- **Input sanitisation**: `email.toLowerCase().trim()` applied before API calls; zod schemas reject unexpected shapes before network calls

---

## Dependencies

All dependencies are already present in `package.json`:

| Dependency | Version | Usage |
|---|---|---|
| `next` | ^15.1.7 | App Router, middleware, pages |
| `next-themes` | ^0.4.4 | Dark/light theme (already wired) |
| `react-hook-form` | ^7.54.2 | Form state management |
| `@hookform/resolvers` | ^4.1.3 | Zod resolver for react-hook-form |
| `zod` | ^3.24.2 | Schema validation |
| `@tanstack/react-query` | ^5.66.11 | Server state / mutation hooks |
| `sonner` | ^2.0.1 | Toast notifications (already configured) |
| `lucide-react` | ^0.475.0 | Eye, EyeOff, Mail, Lock icons |
| `framer-motion` | ^12.4.10 | Subtle form entry animations (optional) |

No new dependencies required.
