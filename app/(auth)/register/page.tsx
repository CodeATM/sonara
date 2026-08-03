import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata = {
  title: "Create account — Sonara",
};

export default function RegisterPage() {
  return (
    <AuthCard
      title="Create your account"
      description="Start your Sonara journey today"
    >
      <RegisterForm />
    </AuthCard>
  );
}
