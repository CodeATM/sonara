# Requirements Document

## Introduction

The Sonara Authentication feature delivers a complete, production-ready authentication flow for the Sonara dashboard. It covers sign-in, registration, forgot-password, and password-reset pages built on Next.js App Router with an `(auth)` route group. All pages use the Sonara Design System tokens exclusively (no hardcoded hex values), support Dark (default) and Light themes via `next-themes`, and manage session state through HTTP-only cookies set by the backend API. Forms use `react-hook-form` + `zod` for validation and React Query for server state. Middleware-based route guarding protects dashboard routes and redirects authenticated users away from auth pages.

---

## Glossary

- **AuthService**: The module at `services/auth.ts` responsible for all authentication-related API calls via `apiClient`
- **LoginForm**: The client component at `components/auth/login-form.tsx` that handles email/password sign-in
- **RegisterForm**: The client component at `components/auth/register-form.tsx` that handles new user registration
- **ForgotPasswordForm**: The client component at `components/auth/forgot-password-form.tsx` that handles password reset requests
- **ResetPasswordForm**: The client component at `components/auth/reset-password-form.tsx` that handles new-password submission with a reset token
- **PasswordInput**: The component at `components/auth/password-input.tsx` that wraps the `Input` primitive with a show/hide toggle and optional strength indicator
- **AuthCard**: The reusable wrapper component at `components/auth/auth-card.tsx` that provides consistent layout and branding for all auth forms
- **Middleware**: The Next.js middleware at `middleware.ts` that enforces route-level authentication guards
- **StrengthCalculator**: The `calculatePasswordStrength` pure function that scores a password from 0 to 4
- **loginSchema**: The zod schema in `schemas/auth.ts` that validates login form inputs
- **registerSchema**: The zod schema in `schemas/auth.ts` that validates registration form inputs
- **forgotPasswordSchema**: The zod schema in `schemas/auth.ts` that validates the forgot-password email input
- **resetPasswordSchema**: The zod schema in `schemas/auth.ts` that validates the reset-password inputs
- **AuthUser**: The data model representing an authenticated user returned by the API
- **ApiError**: The error type thrown by `apiClient` when the API returns a non-2xx response, carrying a `.status` code
- **Design System Token**: A CSS custom property (e.g., `bg-background`, `text-foreground`, `text-muted-foreground`) defined by the Sonara design system — never a raw hex value
- **Protected Route**: Any route under `/(dashboard)/` that requires an active session cookie to access
- **Auth Route**: Any route under `/(auth)/` — `/login`, `/register`, `/forgot-password`, `/reset-password`
- **Public Route**: Routes matching `/_next/`, `/api/`, or `/favicon.ico` that bypass authentication checks
- **callbackUrl**: A URL-encoded query parameter appended to the `/login` redirect URL indicating where to send the user after successful authentication
- **HTTP-only Cookie**: A browser cookie inaccessible to JavaScript; used to store the session token set by the backend API

---

## Requirements

### Requirement 1: Login Form

**User Story:** As a registered user, I want to sign in with my email and password, so that I can access my Sonara dashboard.

#### Acceptance Criteria

1. WHEN a user submits the login form with a valid email and password, THE LoginForm SHALL invoke `AuthService.login` with the normalised credentials (email lowercased and trimmed)
2. WHEN the login form is submitted with an email that does not conform to RFC 5322 format, THE loginSchema SHALL reject the input and THE LoginForm SHALL display a field-level validation error without making an API call
3. WHEN the login form is submitted with an empty password field, THE loginSchema SHALL reject the input and THE LoginForm SHALL display a field-level validation error without making an API call
4. WHEN `AuthService.login` returns successfully, THE LoginForm SHALL navigate the user to `/dashboard`
5. WHEN `AuthService.login` throws an `ApiError` with status 401, THE LoginForm SHALL display the message "Invalid email or password" as a form-level error
6. WHEN `AuthService.login` throws an `ApiError` with status 429, THE LoginForm SHALL display rate-limit guidance and disable the submit button
7. WHEN `AuthService.login` throws an `ApiError` with status 500 or greater, THE LoginForm SHALL display a generic error message via toast notification
8. WHILE the login API call is in-flight, THE LoginForm SHALL render the submit button in a loading state
9. THE LoginForm SHALL render a "Forgot password?" link that navigates to `/forgot-password`
10. THE LoginForm SHALL render a link to `/register` for users who do not yet have an account

---

### Requirement 2: Registration Form

**User Story:** As a new user, I want to create a Sonara account with my name, email, and a secure password, so that I can access the dashboard.

#### Acceptance Criteria

1. WHEN a user submits the register form with valid name, email, password, and matching confirm-password, THE RegisterForm SHALL invoke `AuthService.register` with the submitted payload
2. WHEN the register form is submitted with a password that does not equal the confirm-password field, THE registerSchema SHALL reject the input and THE RegisterForm SHALL display a validation error on the confirm-password field without making an API call
3. WHEN the register form is submitted with a password shorter than 8 characters, THE registerSchema SHALL reject the input and THE RegisterForm SHALL display a field-level validation error
4. WHEN the register form is submitted with a password that contains no uppercase letter, THE registerSchema SHALL reject the input and THE RegisterForm SHALL display a field-level validation error
5. WHEN the register form is submitted with a password that contains no digit, THE registerSchema SHALL reject the input and THE RegisterForm SHALL display a field-level validation error
6. WHEN `AuthService.register` returns successfully, THE RegisterForm SHALL navigate the user to `/dashboard`
7. WHEN `AuthService.register` throws an `ApiError` with status 409, THE RegisterForm SHALL display "An account with this email already exists" with a link to `/login`
8. WHILE the register API call is in-flight, THE RegisterForm SHALL render the submit button in a loading state
9. THE RegisterForm SHALL render a link to `/login` for users who already have an account

---

### Requirement 3: Forgot Password Form

**User Story:** As a user who has forgotten their password, I want to request a password reset email, so that I can regain access to my account.

#### Acceptance Criteria

1. WHEN a user submits a valid email address in the forgot-password form, THE ForgotPasswordForm SHALL invoke `AuthService.requestPasswordReset` with that email
2. WHEN `AuthService.requestPasswordReset` completes successfully, THE ForgotPasswordForm SHALL transition to a success confirmation state displaying a "Check your email" message
3. WHEN `AuthService.requestPasswordReset` throws an error, THE ForgotPasswordForm SHALL display an error alert using the `Alert` component and SHALL NOT reveal whether the submitted email is registered
4. THE ForgotPasswordForm SHALL render a "Back to sign in" link that navigates to `/login`
5. THE ForgotPasswordForm SHALL display the success confirmation state regardless of whether the submitted email corresponds to a registered account, so that email enumeration is prevented
6. WHILE the forgot-password API call is in-flight, THE ForgotPasswordForm SHALL render the submit button in a loading state

---

### Requirement 4: Reset Password Form

**User Story:** As a user who has received a password reset email, I want to set a new password using the reset link, so that I can access my account with updated credentials.

#### Acceptance Criteria

1. WHEN a user submits the reset-password form with matching valid passwords and a valid token, THE ResetPasswordForm SHALL invoke `AuthService.resetPassword` with the token and new password
2. WHEN the reset-password form is submitted with a confirm-password that does not match the password field, THE resetPasswordSchema SHALL reject the input and THE ResetPasswordForm SHALL display a validation error without making an API call
3. WHEN `AuthService.resetPassword` returns successfully, THE ResetPasswordForm SHALL display a success toast notification and navigate the user to `/login`
4. WHEN `AuthService.resetPassword` throws an `ApiError` with status 400, THE ResetPasswordForm SHALL render an error state (not a crash) with a "Request a new link" button that navigates to `/forgot-password`
5. THE ResetPasswordForm SHALL read the reset token from the URL search params and pass it as a prop to the form component
6. WHILE the reset-password API call is in-flight, THE ResetPasswordForm SHALL render the submit button in a loading state

---

### Requirement 5: Route Guard Middleware

**User Story:** As a system operator, I want unauthenticated users to be redirected to the login page and authenticated users to be redirected away from auth pages, so that routes are appropriately protected.

#### Acceptance Criteria

1. WHEN an unauthenticated request (no session cookie) targets a protected route, THE Middleware SHALL redirect the request to `/login` with a `callbackUrl` query parameter containing the original path
2. WHEN an authenticated request (session cookie present) targets an auth route, THE Middleware SHALL redirect the request to `/dashboard`
3. WHEN any request targets a public route, THE Middleware SHALL allow the request to proceed without redirection
4. THE Middleware SHALL URL-encode the `callbackUrl` parameter value to prevent open redirect attacks
5. THE Middleware SHALL only accept `callbackUrl` values that begin with `/` (internal paths) to prevent external redirects
6. THE Middleware SHALL match the auth route group paths: `/login`, `/register`, `/forgot-password`, `/reset-password`

---

### Requirement 6: Password Input Component

**User Story:** As a user entering a password, I want to toggle password visibility and see a strength indicator, so that I can verify my input and choose a strong password.

#### Acceptance Criteria

1. THE PasswordInput SHALL render a show/hide toggle button that switches the input type between `password` and `text`
2. THE PasswordInput show/hide toggle SHALL have `type="button"`, an `aria-label` describing its action, and SHALL be reachable via the Tab key
3. WHERE the `showStrengthIndicator` prop is true, THE PasswordInput SHALL render a 4-segment visual strength bar below the input
4. WHEN the `showStrengthIndicator` prop is true and the password value changes, THE PasswordInput SHALL update the strength bar to reflect the current score returned by `StrengthCalculator`

---

### Requirement 7: Password Strength Calculation

**User Story:** As a user registering or resetting a password, I want real-time feedback on password strength, so that I can choose a sufficiently secure password.

#### Acceptance Criteria

1. THE StrengthCalculator SHALL return a score of 0 for an empty string input
2. THE StrengthCalculator SHALL return a score in the integer range [0, 4] for any string input
3. THE StrengthCalculator SHALL increment the score by 1 for each of the following independent criteria met: length ≥ 8, contains an uppercase letter, contains a digit, contains a special character
4. THE StrengthCalculator SHALL return a colour value that is a Design System Token name — never a raw hex value — for any input
5. WHEN the password score is 0 or 1, THE StrengthCalculator SHALL return the label "Weak" and colour token `error`
6. WHEN the password score is 2, THE StrengthCalculator SHALL return the label "Fair" and colour token `warning`
7. WHEN the password score is 3, THE StrengthCalculator SHALL return the label "Good" and colour token `primary`
8. WHEN the password score is 4, THE StrengthCalculator SHALL return the label "Strong" and colour token `success`

---

### Requirement 8: Zod Validation Schemas

**User Story:** As a developer, I want all auth form inputs to be validated against strict schemas before any API call is made, so that invalid data never reaches the backend.

#### Acceptance Criteria

1. THE loginSchema SHALL reject any input where the email field does not satisfy `z.string().email()`
2. THE loginSchema SHALL reject any input where the password field is an empty string
3. THE registerSchema SHALL reject any input where `password !== confirmPassword`
4. THE registerSchema SHALL reject any input where the password is fewer than 8 characters
5. THE registerSchema SHALL reject any input where the password contains no uppercase letter
6. THE registerSchema SHALL reject any input where the password contains no digit
7. THE registerSchema SHALL reject any input where the name field is fewer than 2 characters or greater than 80 characters
8. THE forgotPasswordSchema SHALL reject any input where the email field does not satisfy `z.string().email()`
9. THE resetPasswordSchema SHALL reject any input where `password !== confirmPassword`
10. THE resetPasswordSchema SHALL reject any input where the password is fewer than 8 characters

---

### Requirement 9: Auth Layout and AuthCard Component

**User Story:** As a user accessing any authentication page, I want a consistent, branded, and visually centred layout, so that the auth experience feels cohesive with the Sonara product.

#### Acceptance Criteria

1. THE auth layout SHALL render a full-viewport container using only Design System Tokens for background colour (e.g., `bg-background`)
2. THE AuthCard SHALL render a `Card` component with `bg-card` and `border-border` Design System Tokens
3. THE AuthCard SHALL render the provided `title` prop using `text-foreground font-semibold text-xl` Design System Tokens
4. WHEN an `description` prop is supplied, THE AuthCard SHALL render it using `text-muted-foreground text-sm` Design System Tokens
5. THE auth layout and AuthCard SHALL contain no hardcoded hexadecimal colour values in any `className` or `style` attribute

---

### Requirement 10: Session Management and Logout

**User Story:** As an authenticated user, I want my session to be managed securely and my state to be cleared on logout, so that my account is protected when I sign out.

#### Acceptance Criteria

1. THE AuthService SHALL never store the session token or any credentials in `localStorage` or `sessionStorage`
2. WHEN `AuthService.logout` is called, THE AuthService SHALL invoke the `/auth/logout` API endpoint to clear the HTTP-only session cookie server-side
3. WHEN `AuthService.logout` is called, THE AuthService SHALL clear the React Query cache via `queryClient.clear()`
4. WHEN `AuthService.logout` completes, THE AuthService SHALL navigate the user to `/login`
5. WHEN `AuthService.login` succeeds, THE AuthService SHALL not persist any token to client-side storage — session continuity is provided solely by the HTTP-only cookie set by the server
