export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  createdAt: string;
  isActive: boolean;
  isVerified: boolean;
}

export interface AuthSession {
  id: string;
  jti: string;
  clientType: string;
  deviceName: string | null;
  expiresAt: string;
}

export interface LoginResult {
  user: AuthUser;
  session: AuthSession;
  verificationRequired: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

/** Sent when the user submits the code from a forgot-password or email-verify email */
export interface VerifyOtpPayload {
  email: string;
  code: string;
  /** Distinguishes the purpose so the client can call the right identity endpoint */
  type: "password_reset" | "email_verification";
}

/** Returned by verifyOtp for password-reset flow — not used by the ThreadPod API */
export interface VerifyOtpResult {
  resetToken: string;
}

export interface ResetPasswordPayload {
  email: string;
  code: string;
  newPassword: string;
}

export interface ResendOtpPayload {
  email: string;
  type: "password_reset" | "email_verification";
}
