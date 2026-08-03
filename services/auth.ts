import { apiClient } from "@/services/api-client";
import { getQueryClient } from "@/lib/query-client";
import type {
  AuthUser,
  LoginCredentials,
  RegisterPayload,
  ForgotPasswordPayload,
  VerifyOtpPayload,
  VerifyOtpResult,
  ResetPasswordPayload,
  ResendOtpPayload,
} from "@/types/auth";

export async function login(credentials: LoginCredentials): Promise<AuthUser> {
  const response = await apiClient.post<AuthUser>("/auth/login", {
    email: credentials.email.toLowerCase().trim(),
    password: credentials.password,
    rememberMe: credentials.rememberMe,
  });
  return response.data as AuthUser;
}

export async function register(payload: RegisterPayload): Promise<AuthUser> {
  const response = await apiClient.post<AuthUser>("/auth/register", payload);
  return response.data as AuthUser;
}

/**
 * Sends a 6-digit OTP to the user's email for password reset.
 * Always returns 200 regardless of whether the email exists (prevents enumeration).
 */
export async function requestPasswordReset(
  payload: ForgotPasswordPayload,
): Promise<void> {
  await apiClient.post("/auth/forgot-password", payload);
}

/**
 * Verifies a 6-digit OTP.
 * - For password_reset: returns a short-lived resetToken to use in resetPassword()
 * - For email_verification: verifies the account; no token returned
 */
export async function verifyOtp(
  payload: VerifyOtpPayload,
): Promise<VerifyOtpResult | void> {
  const response = await apiClient.post<VerifyOtpResult>("/auth/verify-otp", payload);
  if (payload.type === "password_reset") {
    return response.data as VerifyOtpResult;
  }
}

/**
 * Resends an OTP email for the given purpose.
 */
export async function resendOtp(payload: ResendOtpPayload): Promise<void> {
  await apiClient.post("/auth/resend-otp", payload);
}

/**
 * Sets a new password using the resetToken obtained after OTP verification.
 */
export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<void> {
  await apiClient.post("/auth/reset-password", payload);
}

export async function logout(): Promise<void> {
  try {
    await apiClient.post("/auth/logout");
  } finally {
    const queryClient = getQueryClient();
    queryClient.clear();
  }
}

export async function getMe(): Promise<AuthUser> {
  const response = await apiClient.get<AuthUser>("/auth/me");
  return response.data as AuthUser;
}
