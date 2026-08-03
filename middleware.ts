import { NextRequest, NextResponse } from "next/server";

/**
 * Auth routes — unauthenticated access allowed, authenticated users redirected away.
 */
const AUTH_ROUTES = [
  "/login",
  "/register",
  "/forgot-password",
  "/verify-reset-otp",
  "/verify-email",
  "/reset-password",
];

/**
 * Protected route prefixes — these require an active session.
 * Everything NOT in this list is treated as public (including unknown routes
 * so that Next.js can render its own 404 page instead of redirecting).
 */
const PROTECTED_PREFIXES = ["/dashboard"];

function isAuthRoute(pathname: string): boolean {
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

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  // Static assets and API routes — always pass through
  if (isPublicAsset(pathname)) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get("session");
  const hasSession = Boolean(sessionCookie?.value);

  // Authenticated user on an auth page → send to dashboard
  if (isAuthRoute(pathname) && hasSession) {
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
