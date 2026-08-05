"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Mail, User, AlertCircle } from "lucide-react";
import { registerSchema, type RegisterFormValues } from "@/schemas/auth";
import * as AuthService from "@/services/auth";
import { ApiError } from "@/services/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/auth/password-input";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { AuthDivider } from "@/components/auth/auth-divider";
import { cn } from "@/lib/utils";

interface RegisterFormProps {
  className?: string;
}

export function RegisterForm({ className }: RegisterFormProps) {
  const router = useRouter();
  const [formError, setFormError] = React.useState<string | null>(null);
  const [shakeKey, setShakeKey] = React.useState(0);

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const passwordValue = watch("password") ?? "";

  const registerMutation = useMutation({
    mutationFn: (data: RegisterFormValues) =>
      AuthService.register({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
      }),
    onSuccess: (_, variables) => {
      router.push(`/verify-email?email=${encodeURIComponent(variables.email)}`);
    },
    onError: (error: unknown) => {
      if (error instanceof ApiError) {
        if (error.code === "VALIDATION_ERROR") {
          const body = error.data as { error?: { details?: Record<string, string> } };
          const message =
            body?.error?.details?.password ??
            body?.error?.details?.email ??
            error.message;
          setError("password", { type: "server", message });
          setShakeKey((k) => k + 1);
        } else if (error.status === 409) {
          setFormError("An account with this email already exists.");
          setShakeKey((k) => k + 1);
        } else if (error.status >= 500) {
          toast.error("Something went wrong on our end. Try again.");
        } else {
          setFormError(error.message);
          setShakeKey((k) => k + 1);
        }
      } else {
        toast.error("Something went wrong. Check your connection.");
      }
    },
  });

  const onSubmit = (data: RegisterFormValues) => {
    setFormError(null);
    registerMutation.mutate(data);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={cn("space-y-4", className)}
      noValidate
    >
      {/* Google OAuth — stagger slot 1 */}
      <div className="auth-animate-field-1">
        <GoogleAuthButton mode="signup" />
      </div>

      {/* Divider — stagger slot 2 */}
      <div className="auth-animate-field-2">
        <AuthDivider />
      </div>

      {/* First name — stagger slot 3 */}
      <div className="auth-animate-field-3 space-y-1.5">
        <label
          htmlFor="reg-first-name"
          className="text-sm font-medium text-foreground"
        >
          First name
        </label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60 pointer-events-none" />
          <Input
            id="reg-first-name"
            type="text"
            autoComplete="given-name"
            placeholder="Jane"
            className={cn(
              "pl-9",
              errors.firstName &&
                "border-error/60 focus-visible:border-error focus-visible:ring-error/20",
            )}
            {...register("firstName")}
          />
        </div>
        {errors.firstName && (
          <p className="flex items-center gap-1 text-xs text-error animate-[auth-fade-up_0.2s_ease-out_both]">
            <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
            {errors.firstName.message}
          </p>
        )}
      </div>

      {/* Last name — stagger slot 3 */}
      <div className="auth-animate-field-3 space-y-1.5">
        <label
          htmlFor="reg-last-name"
          className="text-sm font-medium text-foreground"
        >
          Last name
        </label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60 pointer-events-none" />
          <Input
            id="reg-last-name"
            type="text"
            autoComplete="family-name"
            placeholder="Smith"
            className={cn(
              "pl-9",
              errors.lastName &&
                "border-error/60 focus-visible:border-error focus-visible:ring-error/20",
            )}
            {...register("lastName")}
          />
        </div>
        {errors.lastName && (
          <p className="flex items-center gap-1 text-xs text-error animate-[auth-fade-up_0.2s_ease-out_both]">
            <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
            {errors.lastName.message}
          </p>
        )}
      </div>

      {/* Email — stagger slot 4 */}
      <div className="auth-animate-field-4 space-y-1.5">
        <label
          htmlFor="reg-email"
          className="text-sm font-medium text-foreground"
        >
          Email
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60 pointer-events-none" />
          <Input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={cn(
              "pl-9",
              errors.email &&
                "border-error/60 focus-visible:border-error focus-visible:ring-error/20",
            )}
            {...register("email")}
          />
        </div>
        {errors.email && (
          <p className="flex items-center gap-1 text-xs text-error animate-[auth-fade-up_0.2s_ease-out_both]">
            <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Password — stagger slot 5 */}
      <div className="auth-animate-field-5 space-y-1.5">
        <label
          htmlFor="reg-password"
          className="text-sm font-medium text-foreground"
        >
          Password
        </label>
        <PasswordInput
          id="reg-password"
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

      {/* Confirm password — stagger slot 5 (same delay, appears together) */}
      <div className="auth-animate-field-5 space-y-1.5">
        <label
          htmlFor="reg-confirm"
          className="text-sm font-medium text-foreground"
        >
          Confirm password
        </label>
        <PasswordInput
          id="reg-confirm"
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

      {/* Form-level error */}
      {formError && (
        <div
          key={shakeKey}
          role="alert"
          className="auth-error-shake flex items-start gap-2 rounded-lg border border-error/20 bg-error/[0.06] px-3 py-2.5"
        >
          <AlertCircle
            className="mt-px h-4 w-4 shrink-0 text-error"
            aria-hidden="true"
          />
          <p className="text-sm leading-snug text-error">
            {formError}{" "}
            {formError.includes("already exists") && (
              <Link
                href="/login"
                className="font-medium underline underline-offset-2 hover:no-underline"
              >
                Sign in instead
              </Link>
            )}
          </p>
        </div>
      )}

      {/* Submit + footer link */}
      <div className="auth-animate-actions space-y-4">
        <Button
          type="submit"
          className="w-full"
          isLoading={registerMutation.isPending}
          disabled={registerMutation.isPending}
        >
          Create account
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-primary transition-colors duration-150 hover:text-accent-foreground"
          >
            Sign in
          </Link>
        </p>
      </div>
    </form>
  );
}
