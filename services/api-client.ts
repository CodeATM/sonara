import { ApiResponse } from "@/types/common";

export class ApiError extends Error {
  public status: number;
  public code?: string;
  public data?: unknown;

  constructor(message: string, status: number, code?: string, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

export interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  /** Skip the single retry-after-refresh behaviour (e.g. login). */
  skipRefresh?: boolean;
  /** Extra attempts for transient failures (default: 2 for safe GET/HEAD). */
  retries?: number;
  /** Per-request timeout in ms (default: 20_000). */
  timeout?: number;
}

/**
 * The dashboard authenticates with httpOnly cookies set by the backend on the
 * same origin (via the /api/* proxy rewrite). Every request therefore carries
 * cookies (`same-origin`), and every mutating request must prove possession of
 * the `tp_csrf` double-submit cookie via the `X-CSRF-Token` header.
 *
 * Requests always go to the SAME origin (`/api/*`) so cookies stay same-origin
 * and the port/domain never matters: dev on localhost:3000 or :3001, prod on
 * the Vercel domain — the Next rewrite forwards to the backend either way.
 */
const CSRF_COOKIE = "tp_csrf";
const CSRF_HEADER = "X-CSRF-Token";
const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
// Endpoints that must never trigger a self-refresh (they ARE the auth flow).
const AUTH_ENDPOINTS = ["/auth/login", "/auth/register", "/auth/refresh"];

const DEFAULT_TIMEOUT_MS = 20_000;
const REFRESH_TIMEOUT_MS = 10_000;
const REFRESH_RETRY_COOLDOWN_MS = 30_000;
const DEFAULT_TRANSIENT_RETRIES = 2;

/** Dispatched when the backend definitively rejects the session. */
export const SESSION_EXPIRED_EVENT = "tp:session-expired";

/**
 * True once the refresh endpoint has DEFINITIVELY rejected the session
 * (401/403), until the next successful refresh. Distinct from "transient
 * failure" — a network blip must never mark the session dead.
 */
let sessionDefinitelyDead = false;

/**
 * True while an explicit sign-out is in flight. The logout request itself
 * clears the session cookies, so the 401s it produces (e.g. the /auth/me
 * refetch that races the navigation) are EXPECTED and must not be treated as a
 * dead session — otherwise the dashboard flashes an "access denied" gate and a
 * spurious "session expired" toast before the redirect lands.
 */
let loggingOut = false;

export function isSessionDefinitelyDead(): boolean {
  return sessionDefinitelyDead;
}

/** Mark that an explicit sign-out has started (suppresses session-expired handling). */
export function beginLogout(): void {
  loggingOut = true;
}

interface RawResult {
  ok: boolean;
  status: number;
  data: unknown;
  networkError: boolean;
}

// ── Session refresh (single-flight) ─────────────────────────────────────

let refreshPromise: Promise<boolean> | null = null;
let lastRefreshFailedAt = 0;

function readCsrfToken(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|;\\s*)${CSRF_COOKIE}=([^;]*)`),
  );
  return match ? decodeURIComponent(match[1]) : null;
}

function emitSessionExpired() {
  if (typeof window === "undefined") return;
  if (loggingOut) return;
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}

/**
 * POST /api/auth/refresh. The backend rotates the refresh token on every
 * successful refresh, so this MUST be single-flight: N concurrent 401s share
 * one refresh, otherwise the rotation race logs the user out.
 *
 * A definitive rejection (401/403) emits `tp:session-expired`. A network
 * error/timeout is transient and deliberately does NOT log the user out.
 */
async function doRefreshSession(): Promise<boolean> {
  const csrf = readCsrfToken();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REFRESH_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        ...(csrf ? { [CSRF_HEADER]: csrf } : {}),
      },
      signal: controller.signal,
    });
  } catch {
    lastRefreshFailedAt = Date.now();
    return false;
  } finally {
    clearTimeout(timer);
  }

  if (response.ok) {
    sessionDefinitelyDead = false;
    return true;
  }

  lastRefreshFailedAt = Date.now();
  if (response.status === 401 || response.status === 403) {
    sessionDefinitelyDead = true;
    emitSessionExpired();
  }
  return false;
}

function refreshSession(): Promise<boolean> {
  // Never refresh while signing out — the 401 is expected, not a dead session.
  if (loggingOut) return Promise.resolve(false);
  // Cooldown after a failure so a retry storm can't hammer the endpoint.
  if (Date.now() - lastRefreshFailedAt < REFRESH_RETRY_COOLDOWN_MS) {
    return Promise.resolve(false);
  }
  if (!refreshPromise) {
    refreshPromise = doRefreshSession().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

// ── Transient-failure handling ──────────────────────────────────────────

function backoffMs(attempt: number): number {
  return 250 * 2 ** attempt + Math.floor(Math.random() * 200);
}

function isTransientFailure(result: RawResult): boolean {
  if (result.networkError) return true;
  if (result.status === 429) return true;
  return result.status >= 500 && result.status !== 501;
}

function isAuthEndpoint(endpoint: string): boolean {
  return AUTH_ENDPOINTS.some((path) => endpoint.includes(path));
}

async function performRequest(
  endpoint: string,
  options: RequestOptions,
): Promise<RawResult> {
  const { params, signal: callerSignal, timeout, headers, ...restOptions } = options;

  // Same-origin /api/* always: the Next.js rewrite proxies to the backend, so
  // cookies stay same-origin regardless of dev port or prod domain.
  const baseUrl = "/api";
  let url = endpoint.startsWith("http") ? endpoint : `${baseUrl}${endpoint}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += (url.includes("?") ? "&" : "?") + queryString;
    }
  }

  const method = (restOptions.method || "GET").toUpperCase();
  const csrf = MUTATING_METHODS.has(method) ? readCsrfToken() : null;

  const controller = new AbortController();
  const onCallerAbort = () => controller.abort();
  if (callerSignal) {
    if (callerSignal.aborted) controller.abort();
    else callerSignal.addEventListener("abort", onCallerAbort, { once: true });
  }
  const timer = setTimeout(() => controller.abort(), timeout ?? DEFAULT_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        ...(csrf ? { [CSRF_HEADER]: csrf } : {}),
        ...headers,
      },
      ...restOptions,
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type");
    let data: unknown;

    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    return { ok: response.ok, status: response.status, data, networkError: false };
  } catch {
    return { ok: false, status: 0, data: null, networkError: true };
  } finally {
    clearTimeout(timer);
    callerSignal?.removeEventListener("abort", onCallerAbort);
  }
}

/**
 * Stability-focused fetch client:
 *  - Retries transient failures (network errors, 429, 5xx) with backoff for
 *    idempotent reads.
 *  - On 401, refreshes the session through ONE shared flight, then retries the
 *    request once — no concurrent refresh stampede, no rotation race.
 *  - Emits `tp:session-expired` only when the backend definitively rejects the
 *    refresh, never on a mere network blip.
 */
export async function fetchClient<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const { skipRefresh = false, retries, timeout, ...requestOptions } = options;
  const method = (requestOptions.method || "GET").toUpperCase();
  const isSafe = SAFE_METHODS.has(method);
  const maxAttempts = retries ?? (isSafe ? DEFAULT_TRANSIENT_RETRIES : 0);

  let result = await performRequest(endpoint, { ...requestOptions, timeout });

  let attempt = 0;
  while (!result.ok && attempt < maxAttempts && isTransientFailure(result)) {
    await new Promise((resolve) => setTimeout(resolve, backoffMs(attempt)));
    result = await performRequest(endpoint, { ...requestOptions, timeout });
    attempt++;
  }

  const refreshable =
    !skipRefresh &&
    !loggingOut &&
    result.status === 401 &&
    !isAuthEndpoint(endpoint);

  if (refreshable && (await refreshSession())) {
    result = await performRequest(endpoint, { ...requestOptions, timeout });
  }

  if (!result.ok) {
    const errorBody = (result.data ?? {}) as { error?: { code?: string; message?: string } };
    const message = result.networkError
      ? "Network request failed. Check your connection and try again."
      : errorBody.error?.message ?? `Request failed with status ${result.status}`;
    throw new ApiError(message, result.status, errorBody.error?.code, result.data);
  }

  // Any successful response proves the session is alive again.
  sessionDefinitelyDead = false;
  loggingOut = false;

  return {
    data: result.data as T,
    status: result.status,
    success: true,
  };
}

export const apiClient = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    fetchClient<T>(endpoint, { ...options, method: "GET" }),
  post: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    fetchClient<T>(endpoint, {
      ...options,
      method: "POST",
      body: JSON.stringify(body),
    }),
  put: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    fetchClient<T>(endpoint, {
      ...options,
      method: "PUT",
      body: JSON.stringify(body),
    }),
  patch: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    fetchClient<T>(endpoint, {
      ...options,
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  delete: <T>(endpoint: string, options?: RequestOptions) =>
    fetchClient<T>(endpoint, { ...options, method: "DELETE" }),
};
