"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { OtpVerifyForm } from "@/components/auth/otp-verify-form";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";

  return (
    <AuthCard
      title="Verify your email"
      description="Enter the 6-character code we sent to confirm your address"
    >
      <OtpVerifyForm email={email} type="email_verification" />
    </AuthCard>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailContent />
    </Suspense>
  );
}
