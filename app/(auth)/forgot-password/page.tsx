import { AuthCard } from "@/components/auth/auth-card";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata = {
  title: "Reset password — Sonara",
};

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      kicker="Reset access"
      title="Forgot your password?"
      description="We’ll email a 6-character code. You set a new password on the next screen."
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
