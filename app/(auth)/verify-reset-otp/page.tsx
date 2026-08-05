"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { OtpVerifyForm } from "@/components/auth/otp-verify-form";

function VerifyResetOtpContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";

  return (
    <AuthCard
      title="Check your email"
      description="Enter the 6-character code we sent you"
    >
      <OtpVerifyForm email={email} type="password_reset" />
    </AuthCard>
  );
}

export default function VerifyResetOtpPage() {
  return (
    <Suspense>
      <VerifyResetOtpContent />
    </Suspense>
  );
}
