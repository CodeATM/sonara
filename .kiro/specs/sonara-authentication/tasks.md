# Implementation Plan: Sonara Authentication

## Overview

Implement a complete authentication flow for the Sonara dashboard using Next.js App Router, TypeScript, react-hook-form + zod, React Query, and HTTP-only cookie-based sessions. No new dependencies are required — all packages are already present in `package.json`.

## Tasks

- [ ] 1. Define auth types and Zod validation schemas
  - Create `types/auth.ts` with `AuthUser`, `LoginCredentials`, `RegisterPayload`, `ForgotPasswordPayload`, `ResetPasswordPayload` interfaces
  - Create `schemas/auth.ts` with `loginSchema`, `registerSchema`, `forgotPasswordSchema`, `resetPasswordSchema` and their inferred TypeScript types
  - Apply `.refine()` for password confirmation checks in `registerSchema` and `resetPasswordSchema`
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9, 8.10_

  - [ ]* 1.1 Write property test: loginSchema rejects all invalid emails
    - **Property 1: Login schema rejects all invalid emails**
    - Use fast-check `fc.string()` filtered to non-email strings; assert `loginSchema.safeParse` returns `success === false`
    - **Validates: Requirements 8.1**

  - [ ]* 1.2 Write property test: registerSchema rejects all mismatched passwords
    - **Property 2: Register schema rejects all mismatched passwords**
    - Use fast-check to generate pairs where `password !== confirmPassword`; assert `registerSchema.safeParse` returns `success === false`
    - **Validates: Requirements 8.3**

- [ ] 2. Implement `calculatePasswordStrength` utility
  - Create `lib/password-strength.ts` exporting `calculatePasswordStrength(password: string): StrengthResult`
  - Implement the four independent scoring criteria: length ≥ 8, uppercase, digit, special character
  - Return `{ score, label, colour }` using only Design System Token names (`error`, `warning`, `primary`, `success`) — no raw hex values
  - Handle empty string input (score 0, label `""`, colour `"muted"`)
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8_

  - [ ]* 2.1 Write property test: strength score is always in [0, 4]
    - **Property 3: Password strength score is bounded**
    - Use fast-check `fc.string()` to assert score is always an integer in [0, 4]
    - **Validates: Requirements 7.2**

  - [ ]* 2.2 Write property test: strength score is monotonically non-decreasing
    - **Property 4: Password strength is monotonically non-decreasing**
    - Use fast-check to generate a password string and a character satisfying one criterion; assert appending it never decreases the score
    - **Validates: Requirements 7.3**

- [ ] 3. Implement `AuthService` in `services/auth.ts`
  - Add `login`, `register`, `requestPasswordReset`, `resetPassword`, `logout` functions using the existing `apiClient`
  - `login` must lowercase and trim the email before the API call
  - `logout` must call `queryClient.clear()` then navigate to `/login` — never write tokens to `localStorage` or `sessionStorage`
  - Export `getMe` function for `useAuth` hook consumption
  - _Requirements: 1.1, 2.1, 3.1, 4.1, 10.1, 10.2, 10.3, 10.4, 10.5_

- [ ] 4. Checkpoint — verify schemas, strength util, and service compile cleanly
  - Ensure all TypeScript types resolve, all zod schemas export their inferred types, and `AuthService` functions satisfy their interfaces
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Implement `PasswordInput` component
  - Create `components/auth/password-input.tsx`
  - Wrap existing `Input` primitive with an absolutely-positioned show/hide toggle button (`type="button"`, `aria-label` describing action, Tab-reachable)
  - When `showStrengthIndicator` prop is true, render a 4-segment strength bar below the input driven by `calculatePasswordStrength`
  - Use only Design System Token class names for colours; no hardcoded hex values
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [ ] 6. Implement `AuthCard` component and auth layout
  - Create `components/auth/auth-card.tsx` rendering a `Card` with `bg-card border-border` tokens, `title` (`text-foreground font-semibold text-xl`), and optional `description` (`text-muted-foreground text-sm`)
  - Create `app/(auth)/layout.tsx` as a server component with `bg-background min-h-screen` full-viewport container and Sonara wordmark
  - No hardcoded hex colour values anywhere in className or style attributes
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [ ] 7. Implement `LoginForm` and login page
  - Create `components/auth/login-form.tsx` as a client component using `useForm` with `zodResolver(loginSchema)`
  - Wire `useLoginMutation` (React Query `useMutation` calling `AuthService.login`) to handle loading, 401, 429, and 5xx error states per the design error-handling spec
  - Show inline field errors, form-level error for 401/429, and sonner toast for 5xx
  - Disable submit button and surface rate-limit guidance on 429
  - Render "Forgot password?" link to `/forgot-password` and sign-up link to `/register`
  - Create `app/(auth)/login/page.tsx` wrapping `LoginForm` in `AuthCard`
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 1.10_

- [ ] 8. Implement `RegisterForm` and register page
  - Create `components/auth/register-form.tsx` as a client component using `useForm` with `zodResolver(registerSchema)`
  - Include name, email, password (with `showStrengthIndicator`), and confirm-password fields using `PasswordInput`
  - Handle 409 conflict with inline error and link to `/login`; show loading state on submit
  - Create `app/(auth)/register/page.tsx` wrapping `RegisterForm` in `AuthCard`
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9_

- [ ] 9. Implement `ForgotPasswordForm` and forgot-password page
  - Create `components/auth/forgot-password-form.tsx` with `idle | loading | success | error` states
  - On success transition to confirmation UI (envelope icon + "Check your email" message) — do NOT reveal whether email is registered
  - On error display `Alert` component; never expose enumeration information
  - Render "Back to sign in" link to `/login`
  - Create `app/(auth)/forgot-password/page.tsx` wrapping form in `AuthCard`
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

- [ ] 10. Implement `ResetPasswordForm` and reset-password page
  - Create `components/auth/reset-password-form.tsx` accepting `token: string` prop
  - Use `useForm` with `zodResolver(resetPasswordSchema)`; both password fields use `PasswordInput`
  - On 400 ApiError render error state UI with "Request a new link" button navigating to `/forgot-password` — not a crash or toast
  - On success show sonner toast then `router.push('/login')`
  - Create `app/(auth)/reset-password/page.tsx` that reads token from `useSearchParams` and passes it to `ResetPasswordForm`
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [ ] 11. Implement route guard middleware
  - Create `middleware.ts` at project root
  - Classify each request as public, auth route, or protected route using the path patterns from the design
  - Redirect unauthenticated requests to protected routes → `/login?callbackUrl=<encoded-path>`
  - Redirect authenticated requests to auth routes → `/dashboard`
  - URL-encode `callbackUrl`; only follow callbackUrl values that begin with `/`
  - Export `config.matcher` to exclude `_next/static`, `_next/image`, and `favicon.ico`
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

  - [ ]* 11.1 Write property test: middleware redirects all unauthenticated requests to login
    - **Property 5: Middleware redirects all unauthenticated requests to login**
    - Use fast-check to generate protected-route path strings; assert redirect location starts with `/login`
    - **Validates: Requirements 5.1**

  - [ ]* 11.2 Write property test: middleware redirects all authenticated requests away from auth pages
    - **Property 6: Middleware redirects all authenticated requests away from auth pages**
    - Use fast-check to generate auth-route paths with a session cookie present; assert redirect is to `/dashboard`
    - **Validates: Requirements 5.2**

  - [ ]* 11.3 Write property test: callbackUrl is always URL-encoded
    - **Property 7: Middleware callbackUrl is always URL-encoded**
    - Use fast-check `fc.webPath()` to generate paths (including those with special chars); assert the `callbackUrl` param equals `encodeURIComponent(path)`
    - **Validates: Requirements 5.4**

- [ ] 12. Implement `useAuth` hook
  - Create `hooks/use-auth.ts` using React Query `useQuery` to call `AuthService.getMe` with `staleTime: Infinity`
  - Expose `{ user, isLoading, logout }` where `logout` calls `AuthService.logout`
  - _Requirements: 10.2, 10.3, 10.4_

- [ ] 13. Final checkpoint — full integration pass
  - Run `tsc --noEmit` and `eslint .` and confirm zero errors
  - Verify all auth routes render without runtime errors
  - Confirm middleware config matcher covers all protected and auth routes
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Property tests use `fast-check` — add it as a dev dependency (`npm install -D fast-check`) before running them
- All colour values must use Design System Token class names (e.g. `text-error`, `bg-success`) — never raw hex values
- Session state is managed entirely by HTTP-only cookies; no client-side token storage under any circumstance
