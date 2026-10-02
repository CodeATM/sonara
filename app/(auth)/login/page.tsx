import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = {
  title: "Sign in — Sonara",
};

export default function LoginPage() {
  return (
    <AuthCard
      kicker="Sign in"
      title="Welcome back"
      description="Use Google or your email. Your collections pick up exactly where you left them."
    >
      <LoginForm />
    </AuthCard>
  );
}
