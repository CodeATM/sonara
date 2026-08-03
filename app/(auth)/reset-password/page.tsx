"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const resetToken = searchParams.get("token") ?? "";

  return (
    <AuthCard
      title="Set new password"
      description="Choose a strong password for your account"
    >
      <ResetPasswordForm resetToken={resetToken} />
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordContent />
    </Suspense>
  );
}
