export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

/** Sent when the user submits the OTP from a forgot-password or email-verify email */
export interface VerifyOtpPayload {
  email: string;
  otp: string;
  /** Distinguishes the purpose of the OTP so the backend can route accordingly */
  type: "password_reset" | "email_verification";
}

/** Returned by verifyOtp for password-reset flow — opaque short-lived token */
export interface VerifyOtpResult {
  resetToken: string;
}

export interface ResetPasswordPayload {
  /** Short-lived token returned by the verify-OTP step */
  resetToken: string;
  password: string;
}

export interface ResendOtpPayload {
  email: string;
  type: "password_reset" | "email_verification";
}
