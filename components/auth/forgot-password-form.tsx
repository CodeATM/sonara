"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Mail, ArrowLeft, AlertCircle, Send } from "lucide-react";
import { forgotPasswordSchema, type ForgotPasswordFormValues } from "@/schemas/auth";
import * as AuthService from "@/services/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

interface ForgotPasswordFormProps {
  className?: string;
}

export function ForgotPasswordForm({ className }: ForgotPasswordFormProps) {
  const router = useRouter();
  const [apiError, setApiError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const sendOtpMutation = useMutation({
    mutationFn: AuthService.requestPasswordReset,
    onSuccess: (_, variables) => {
      // Navigate to OTP entry, carrying the email so we can show it and resend
      router.push(
        `/verify-reset-otp?email=${encodeURIComponent(variables.email)}`,
      );
    },
    onError: () => {
      setApiError("Something went wrong. Please try again.");
    },
  });

  const onSubmit = (data: ForgotPasswordFormValues) => {
    setApiError(null);
    sendOtpMutation.mutate(data);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={cn("space-y-5", className)}
      noValidate
    >
      <p className="auth-animate-field-1 text-sm leading-relaxed text-muted-foreground">
        Enter your email and we&apos;ll send a 6-character code to reset your password.
      </p>

      {apiError && (
        <Alert variant="destructive" className="animate-[auth-fade-up_0.2s_ease-out_both]">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{apiError}</AlertDescription>
        </Alert>
      )}

      {/* Email */}
      <div className="auth-animate-field-2 space-y-1.5">
        <label
          htmlFor="forgot-email"
          className="text-sm font-medium text-foreground"
        >
          Email
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60 pointer-events-none" />
          <Input
            id="forgot-email"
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

      <div className="auth-animate-actions space-y-4">
        <Button
          type="submit"
          className="w-full gap-2"
          isLoading={sendOtpMutation.isPending}
          disabled={sendOtpMutation.isPending}
        >
          {!sendOtpMutation.isPending && <Send className="h-4 w-4" />}
          Send code
        </Button>

        <div className="text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to sign in
          </Link>
        </div>
      </div>
    </form>
  );
}
