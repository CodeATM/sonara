"use client";

import { useEffect } from "react";

let pingedThisLoad = false;

/**
 * Fire-and-forget GET /health so a sleeping Render free instance starts
 * warming as soon as anyone opens the site. Never blocks UI, never retries,
 * never touches session/CSRF.
 *
 * `/health` (not `/api/health`) because the backend mounts its health route
 * at the root; next.config.ts rewrites this path to the upstream for us.
 */
export function WakeBackend() {
  useEffect(() => {
    if (pingedThisLoad) return;
    pingedThisLoad = true;

    void fetch("/health", {
      method: "GET",
      credentials: "omit",
      cache: "no-store",
      keepalive: true,
    }).catch(() => {
      /* ignore — this is only a wake ping */
    });
  }, []);

  return null;
}
