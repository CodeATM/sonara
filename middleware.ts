import { NextRequest, NextResponse } from "next/server";

/**
 * Guest-only auth routes — unauthenticated access allowed, authenticated users
 * redirected away. The verification pages (`/verify-email`,
 * `/verify-reset-otp`) are intentionally NOT listed here: the email-verification
 * prompt is part of the register/login flow while the user is already
 * authenticated (the backend just set the session cookies), so those pages must
 * stay reachable regardless of session state.
 */
const AUTH_ROUTES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
];

/**
 * Protected route prefixes — these require an active session.
 * Everything NOT in this list is treated as public (including unknown routes
 * so that Next.js can render its own 404 page instead of redirecting).
 *
 * NOTE: The session cookie name must match exactly what the backend sets via
 * the /api proxy rewrite. Check browser DevTools → Application → Cookies to
 * confirm the cookie name after a successful login, then update SESSION_COOKIE.
 */
const PROTECTED_PREFIXES = ["/dashboard"];

function isGuestRoute(pathname: string): boolean {
  return AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isPublicAsset(pathname: string): boolean {
  return (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/api/") ||
    pathname === "/favicon.ico" ||
    /\.(png|jpg|jpeg|gif|svg|ico|webp|woff|woff2|ttf|otf|css|js|map)$/.test(pathname)
  );
}

/**
 * The dashboard's session is the httpOnly `tp_session` presence cookie set by
 * the ThreadPod backend through the same-origin /api/* proxy rewrite.
 *
 * We deliberately key off the *presence* cookie, not the access-token cookie:
 * the access token (and its cookie) expire every 15 minutes, but the session
 * (refresh token) lasts 60 days. Gating on the access-token cookie would
 * hard-bounce a perfectly good user back to /login the instant their access
 * token rolls over. Instead, `tp_session` signals "a live session exists" and
 * lets the page through; the client's `useAuth`/`getMe` then transparently
 * refreshes the access token in the background. Only when the session is truly
 * gone (logout, or the backend clears the cookies when a refresh is rejected)
 * do we send the user to /login.
 */
const SESSION_COOKIE = "tp_session";
const ACCESS_TOKEN_COOKIE = "tp_access_token";

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  // Static assets and API routes — always pass through
  if (isPublicAsset(pathname)) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get(SESSION_COOKIE);
  const hasSession = Boolean(sessionCookie?.value);
  // A fresh access-token cookie means the user was active within the last
  // ~15 minutes. Guest pages only bounce to /dashboard for those users; when
  // the access token has expired, the user may land on /login and either sign
  // in or navigate to /dashboard (which transparently refreshes).
  const accessTokenCookie = request.cookies.get(ACCESS_TOKEN_COOKIE);
  const hasFreshAccessToken = Boolean(accessTokenCookie?.value);

  // Authenticated user on a guest-only auth page → send to dashboard
  if (isGuestRoute(pathname) && hasSession && hasFreshAccessToken) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Unauthenticated user on a protected route → send to login
  if (isProtectedRoute(pathname) && !hasSession) {
    const safeCallback = pathname.startsWith("/") ? encodeURIComponent(pathname) : "";
    const loginUrl = new URL(
      `/login${safeCallback ? `?callbackUrl=${safeCallback}` : ""}`,
      request.url,
    );
    return NextResponse.redirect(loginUrl);
  }

  // Everything else (unknown routes, public pages) — let Next.js handle it
  // This allows the 404 not-found page to render correctly.
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
