"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { AlertCircle, RotateCcw, CheckCircle2 } from "lucide-react";
import * as AuthService from "@/services/auth";
import { ApiError } from "@/services/api-client";
import { Button } from "@/components/ui/button";
import { OtpInput } from "@/components/auth/otp-input";
import { cn } from "@/lib/utils";

interface OtpVerifyFormProps {
  email: string;
  type: "password_reset" | "email_verification";
  className?: string;
}

const RESEND_COOLDOWN_SECONDS = 60;

export function OtpVerifyForm({ email, type, className }: OtpVerifyFormProps) {
  const router = useRouter();
  const [otp, setOtp] = React.useState("");
  const [otpError, setOtpError] = React.useState<string | null>(null);
  const [shakeKey, setShakeKey] = React.useState(0);
  const [resendCooldown, setResendCooldown] = React.useState(0);
  const [resendSuccess, setResendSuccess] = React.useState(false);

  // Countdown timer for resend
  React.useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const verifyMutation = useMutation({
    mutationFn: () =>
      AuthService.verifyOtp({ email, code: otp, type }),
    onSuccess: () => {
      if (type === "password_reset") {
        // Store the verified credentials in sessionStorage — never in the URL.
        // sessionStorage is tab-scoped, cleared on tab close, and never sent
        // to any server. The reset-password page reads and immediately clears it.
        sessionStorage.setItem(
          "sonara_reset",
          JSON.stringify({ email, code: otp }),
        );
        router.push("/reset-password");
      } else {
        // Email verified — go to dashboard
        router.push("/dashboard");
      }
    },
    onError: (error: unknown) => {
      setShakeKey((k) => k + 1);
      if (error instanceof ApiError) {
        if (error.status === 400 || error.status === 422) {
          setOtpError("Incorrect or expired code. Please try again.");
        } else if (error.status === 429) {
          setOtpError("Too many attempts. Request a new code.");
        } else {
          setOtpError("Something went wrong. Please try again.");
        }
      } else {
        setOtpError("Something went wrong. Check your connection.");
      }
      setOtp("");
    },
  });

  const resendMutation = useMutation({
    mutationFn: () => AuthService.resendOtp({ email, type }),
    onSuccess: () => {
      setResendSuccess(true);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setOtpError(null);
      setOtp("");
      setTimeout(() => setResendSuccess(false), 3000);
    },
    onError: () => {
      setOtpError("Couldn't resend the code. Please try again.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setOtpError("Enter the 6-character code from your email.");
      setShakeKey((k) => k + 1);
      return;
    }
    setOtpError(null);
    verifyMutation.mutate();
  };

  const maskedEmail = email.replace(/(.{2}).+(@.+)/, "$1•••$2");

  return (
    <form
      onSubmit={handleSubmit}
      className={cn("space-y-6", className)}
      noValidate
    >
      {/* Description */}
      <p className="auth-animate-field-1 text-sm leading-relaxed text-muted-foreground">
        We sent a 6-character code to{" "}
        <span className="font-medium text-foreground">{maskedEmail}</span>.
        {" "}Enter it below.
      </p>

      {/* OTP boxes */}
      <div
        key={shakeKey}
        className={cn(
          "auth-animate-field-2",
          otpError && shakeKey > 0 && "auth-error-shake",
        )}
      >
        <OtpInput
          value={otp}
          onChange={(val) => {
            setOtp(val);
            if (otpError) setOtpError(null);
          }}
          disabled={verifyMutation.isPending}
          hasError={!!otpError}
        />
      </div>

      {/* Error message */}
      {otpError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-error/20 bg-error/[0.06] px-3 py-2.5 animate-[auth-fade-up_0.2s_ease-out_both]"
        >
          <AlertCircle className="mt-px h-4 w-4 shrink-0 text-error" aria-hidden="true" />
          <p className="text-sm leading-snug text-error">{otpError}</p>
        </div>
      )}

      {/* Resend success */}
      {resendSuccess && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-success/20 bg-success/[0.06] px-3 py-2.5 animate-[auth-fade-up_0.2s_ease-out_both]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
          <p className="text-sm text-success">New code sent to your email.</p>
        </div>
      )}

      {/* Submit */}
      <div className="auth-animate-actions space-y-4">
        <Button
          type="submit"
          className="w-full"
          isLoading={verifyMutation.isPending}
          disabled={verifyMutation.isPending || otp.length !== 6}
        >
          {type === "password_reset" ? "Continue" : "Verify email"}
        </Button>

        {/* Resend */}
        <div className="text-center">
          {resendCooldown > 0 ? (
            <p className="text-sm text-muted-foreground">
              Resend code in{" "}
              <span className="tabular-nums font-medium text-foreground">
                {resendCooldown}s
              </span>
            </p>
          ) : (
            <button
              type="button"
              onClick={() => resendMutation.mutate()}
              disabled={resendMutation.isPending}
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RotateCcw
                className={cn("h-3.5 w-3.5", resendMutation.isPending && "animate-spin")}
              />
              Resend code
            </button>
          )}
        </div>

        {/* Back link */}
        {type === "password_reset" && (
          <div className="text-center">
            <Link
              href="/forgot-password"
              className="text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
            >
              Use a different email
            </Link>
          </div>
        )}

        {type === "email_verification" && (
          <div className="text-center">
            <Link
              href="/login"
              className="text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
            >
              Verify later — sign in
            </Link>
          </div>
        )}
      </div>
    </form>
  );
}
