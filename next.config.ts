import type { NextConfig } from "next";

/**
 * The dashboard talks to the ThreadPod API through a same-origin proxy so the
 * httpOnly auth cookies stay same-origin (no cross-site cookie / CORS pain).
 *
 * Local dev:     Next rewrites /api/*  ->  http://localhost:5000/api/*
 * Vercel prod:   set API_PROXY_TARGET  ->  https://<render-api>/api/*
 *
 * `/health` is proxied separately: the backend mounts its health route at the
 * root (`app.use('/health', ...)`), not under `/api`. It is public and takes
 * no credentials, so it does not need to sit behind the cookie-auth prefix.
 *
 * Response headers (Set-Cookie) from the upstream are passed back to the
 * browser, so the browser stores the cookies against THIS origin while the
 * upstream (Render) never has to configure CORS for the dashboard.
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Lint runs separately via `npm run lint`; the Next build's own lint pass
  // has proved unreliable (stale .next/cache/eslint artifacts).
  eslint: {
    ignoreDuringBuilds: true,
  },
  async rewrites() {
    const target = process.env.API_PROXY_TARGET?.trim();
    if (!target && process.env.NODE_ENV === "production") {
      // Fail the build loudly instead of silently proxying to localhost.
      throw new Error(
        "API_PROXY_TARGET is required in production. Set it to the hosted " +
          "ThreadPod API, e.g. https://api.threadpod.com",
      );
    }
    const backend = (target || "http://localhost:5000").replace(/\/+$/, "");
    return [
      {
        source: "/api/:path*",
        destination: `${backend}/api/:path*`,
      },
      {
        source: "/health",
        destination: `${backend}/health`,
      },
    ];
  },
};

export default nextConfig;
