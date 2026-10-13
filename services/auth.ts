import { apiClient, ApiError } from "@/services/api-client";
import { getQueryClient } from "@/lib/query-client";
import type {
  AuthUser,
  ForgotPasswordPayload,
  LoginCredentials,
  LoginResult,
  RegisterPayload,
  ResendOtpPayload,
  ResetPasswordPayload,
  VerifyOtpPayload,
} from "@/types/auth";

/**
 * The backend wraps all responses in { success, message, data }.
 * This helper unwraps that envelope so service functions work with
 * the actual payload directly.
 */
interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

function unwrap<T>(raw: unknown): T {
  if (
    raw !== null &&
    typeof raw === "object" &&
    "data" in (raw as object) &&
    "success" in (raw as object)
  ) {
    return (raw as ApiEnvelope<T>).data;
  }
  return raw as T;
}
interface RawUser {
  id: string;
  email: string;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  profile?: {
    firstName?: string | null;
    lastName?: string | null;
    avatarUrl?: string | null;
  };
}

interface RawAuthData {
  verificationRequired?: boolean;
  session?: {
    id: string;
    jti: string;
    clientType: string;
    deviceName: string | null;
    expiresAt: string;
  };
  user?: RawUser;
}

function mapUser(raw: RawUser): AuthUser {
  const name = [raw.profile?.firstName, raw.profile?.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  return {
    id: raw.id,
    email: raw.email,
    name: name || raw.email,
    avatarUrl: raw.profile?.avatarUrl ?? null,
    createdAt: raw.createdAt,
    isActive: raw.isActive,
    isVerified: raw.isVerified,
  };
}

export async function login(credentials: LoginCredentials): Promise<LoginResult> {
  const response = await apiClient.post<unknown>("/auth/login", {
    email: credentials.email.toLowerCase().trim(),
    password: credentials.password,
    clientType: "dashboard",
    deviceName: "Web Dashboard",
  });

  const data = unwrap<RawAuthData>(response.data);
  return {
    user: mapUser(data.user!),
    session: data.session!,
    verificationRequired: data.verificationRequired ?? false,
  };
}

export async function register(payload: RegisterPayload): Promise<AuthUser> {
  const response = await apiClient.post<unknown>("/auth/register", {
    email: payload.email.toLowerCase().trim(),
    password: payload.password,
    firstName: payload.firstName,
    lastName: payload.lastName,
    clientType: "dashboard",
    deviceName: "Web Dashboard",
  });
  const data = unwrap<RawAuthData>(response.data);
  return mapUser(data.user!);
}

/**
 * Sends a verification code to the user's email for password reset.
 * Always returns regardless of whether the email exists (prevents enumeration).
 */
export async function requestPasswordReset(
  payload: ForgotPasswordPayload,
): Promise<void> {
  await apiClient.post("/identity/forgot-password", payload);
}

/**
 * Verifies a code.
 * - password_reset: POST /identity/forgot-password/verify-code
 *   The API answers `200 { valid: boolean }` for ANY code (anti-enumeration),
 *   so a wrong code must be rejected here before advancing the flow.
 * - email_verification: POST /identity/email-verification/verify
 *   A wrong code surfaces as a 400 VERIFICATION_CODE_INVALID from the server.
 */
export async function verifyOtp(payload: VerifyOtpPayload): Promise<void> {
  if (payload.type === "password_reset") {
    const response = await apiClient.post<{ valid: boolean }>(
      "/identity/forgot-password/verify-code",
      {
        email: payload.email,
        code: payload.code,
      },
    );

    if (response.data?.valid === false) {
      throw new ApiError(
        "Incorrect or expired code. Please try again.",
        400,
        "VERIFICATION_CODE_INVALID",
      );
    }
    return;
  }

  await apiClient.post("/identity/email-verification/verify", {
    email: payload.email,
    code: payload.code,
  });
}

/**
 * Resends a verification code for the given purpose.
 */
export async function resendOtp(payload: ResendOtpPayload): Promise<void> {
  if (payload.type === "email_verification") {
    await apiClient.post("/identity/email-verification/resend", {
      email: payload.email,
    });
    return;
  }

  // Password reset re-issues a new code via the same forgot-password endpoint.
  await apiClient.post("/identity/forgot-password", {
    email: payload.email,
  });
}

/**
 * Sets a new password using the email + code from the reset flow.
 */
export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<void> {
  await apiClient.post("/identity/forgot-password/reset", {
    email: payload.email,
    code: payload.code,
    newPassword: payload.newPassword,
  });
}

export async function logout(): Promise<void> {
  try {
    // skipRefresh: a 401 here IS the desired outcome (the session is being
    // torn down) — never try to refresh it back to life.
    await apiClient.post("/auth/logout", undefined, { skipRefresh: true });
  } finally {
    const queryClient = getQueryClient();
    queryClient.clear();
  }
}

export async function getMe(): Promise<AuthUser> {
  const response = await apiClient.get<unknown>("/auth/me");
  const data = unwrap<{ user: RawUser }>(response.data);
  return mapUser(data.user);
}
