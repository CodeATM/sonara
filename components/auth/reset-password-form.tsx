"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { resetPasswordSchema, type ResetPasswordFormValues } from "@/schemas/auth";
import * as AuthService from "@/services/auth";
import { ApiError } from "@/services/api-client";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/auth/password-input";
import { cn } from "@/lib/utils";

interface ResetPasswordFormProps {
  /** Email the reset code was sent to, passed via URL query params */
  email: string;
  /** Verification code from the reset email, passed via URL query params */
  code: string;
  className?: string;
}

export function ResetPasswordForm({ email, code, className }: ResetPasswordFormProps) {
  const router = useRouter();
  const [tokenError, setTokenError] = React.useState(!email || !code);
  const [success, setSuccess] = React.useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const passwordValue = watch("password") ?? "";

  const resetMutation = useMutation({
    mutationFn: (data: ResetPasswordFormValues) =>
      AuthService.resetPassword({
        email,
        code,
        newPassword: data.password,
      }),
    onSuccess: () => {
      setSuccess(true);
      // Brief pause so the user sees the success state, then redirect
      setTimeout(() => router.push("/login"), 2000);
    },
    onError: (error: unknown) => {
      if (error instanceof ApiError && error.code === "VALIDATION_ERROR") {
        const body = error.data as { error?: { details?: Record<string, string> } };
        const message =
          body?.error?.details?.newPassword ??
          "There's a problem with your new password.";
        setError("password", { type: "server", message });
      } else if (error instanceof ApiError && (error.status === 400 || error.status === 401)) {
        setTokenError(true);
      } else if (error instanceof ApiError && error.status >= 500) {
        toast.error("Something went wrong on our end. Try again.");
      } else {
        toast.error("Something went wrong. Check your connection.");
      }
    },
  });

  // Missing or invalid token
  if (tokenError) {
    return (
      <div className={cn("auth-success-in space-y-5 py-2 text-center", className)}>
        <div className="relative mx-auto flex h-14 w-14 items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-error/10" aria-hidden="true" />
          <div className="absolute inset-[-6px] rounded-full bg-error/5" aria-hidden="true" />
          <AlertCircle className="h-7 w-7 text-error" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <p className="font-semibold tracking-tight text-foreground">
            Code expired
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            This session has expired or is invalid. Request a new code to continue.
          </p>
        </div>
        <Button asChild className="w-full">
          <Link href="/forgot-password">Request a new code</Link>
        </Button>
      </div>
    );
  }

  // Success state — shown briefly before redirect
  if (success) {
    return (
      <div className={cn("auth-success-in space-y-5 py-2 text-center", className)}>
        <div className="relative mx-auto flex h-14 w-14 items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-success/10" aria-hidden="true" />
          <div className="absolute inset-[-6px] rounded-full bg-success/5" aria-hidden="true" />
          <CheckCircle2 className="h-7 w-7 text-success" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <p className="font-semibold tracking-tight text-foreground">
            Password updated
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Your password has been changed. Redirecting you to sign in…
          </p>
        </div>
      </div>
    );
  }

  const onSubmit = (data: ResetPasswordFormValues) => {
    resetMutation.mutate(data);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={cn("space-y-5", className)}
      noValidate
    >
      <div className="auth-animate-field-1 space-y-1.5">
        <label
          htmlFor="reset-password"
          className="text-sm font-medium text-foreground"
        >
          New password
        </label>
        <PasswordInput
          id="reset-password"
          autoComplete="new-password"
          placeholder="••••••••"
          showStrengthIndicator
          value={passwordValue}
          className={
            errors.password
              ? "border-error/60 focus-visible:border-error focus-visible:ring-error/20"
              : ""
          }
          {...register("password")}
        />
        {errors.password && (
          <p className="flex items-center gap-1 text-xs text-error animate-[auth-fade-up_0.2s_ease-out_both]">
            <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
            {errors.password.message}
          </p>
        )}
      </div>

      <div className="auth-animate-field-2 space-y-1.5">
        <label
          htmlFor="reset-confirm"
          className="text-sm font-medium text-foreground"
        >
          Confirm new password
        </label>
        <PasswordInput
          id="reset-confirm"
          autoComplete="new-password"
          placeholder="••••••••"
          className={
            errors.confirmPassword
              ? "border-error/60 focus-visible:border-error focus-visible:ring-error/20"
              : ""
          }
          {...register("confirmPassword")}
        />
        {errors.confirmPassword && (
          <p className="flex items-center gap-1 text-xs text-error animate-[auth-fade-up_0.2s_ease-out_both]">
            <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      <div className="auth-animate-actions">
        <Button
          type="submit"
          className="w-full"
          isLoading={resetMutation.isPending}
          disabled={resetMutation.isPending}
        >
          Set new password
        </Button>
      </div>
    </form>
  );
}
