import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata = {
  title: "Create account — Sonara",
};

export default function RegisterPage() {
  return (
    <AuthCard
      kicker="New workspace"
      title="Create your account"
      description="A few details, then you can start saving sources and making things from them."
    >
      <RegisterForm />
    </AuthCard>
  );
}
