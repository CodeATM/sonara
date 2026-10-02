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
      kicker="Reset code"
      title="Check your email"
      description="Paste the 6-character code from the message. Next you’ll choose a new password."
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
