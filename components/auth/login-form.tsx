"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Mail, Lock, AlertCircle } from "lucide-react";
import { loginSchema, type LoginFormValues } from "@/schemas/auth";
import * as AuthService from "@/services/auth";
import { ApiError } from "@/services/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { PasswordInput } from "@/components/auth/password-input";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { AuthDivider } from "@/components/auth/auth-divider";
import { cn } from "@/lib/utils";

interface LoginFormProps {
  className?: string;
}

export function LoginForm({ className }: LoginFormProps) {
  const router = useRouter();
  const [formError, setFormError] = React.useState<string | null>(null);
  const [shakeKey, setShakeKey] = React.useState(0);
  const [rateLimitCooldown, setRateLimitCooldown] = React.useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { rememberMe: false },
  });

  const rememberMe = watch("rememberMe");

  const loginMutation = useMutation({
    mutationFn: AuthService.login,
    onSuccess: () => {
      router.push("/dashboard");
    },
    onError: (error: unknown) => {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          setFormError("Invalid email or password.");
          setShakeKey((k) => k + 1);
        } else if (error.status === 429) {
          setFormError("Too many attempts. Please wait before trying again.");
          setShakeKey((k) => k + 1);
          setRateLimitCooldown(true);
          setTimeout(() => setRateLimitCooldown(false), 30_000);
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

  const onSubmit = (data: LoginFormValues) => {
    setFormError(null);
    loginMutation.mutate(data);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={cn("space-y-5", className)}
      noValidate
    >
      {/* Google OAuth — stagger slot 1 */}
      <div className="auth-animate-field-1">
        <GoogleAuthButton mode="signin" />
      </div>

      {/* Divider — stagger slot 2 */}
      <div className="auth-animate-field-2">
        <AuthDivider />
      </div>

      {/* Email — stagger slot 3 */}
      <div className="auth-animate-field-3 space-y-1.5">
        <label
          htmlFor="login-email"
          className="text-sm font-medium text-foreground"
        >
          Email
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60 pointer-events-none transition-colors" />
          <Input
            id="login-email"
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

      {/* Password — stagger slot 4 */}
      <div className="auth-animate-field-4 space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="login-password"
            className="text-sm font-medium text-foreground"
          >
            Password
          </label>
          <Link
            href="/forgot-password"
            className="text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <Lock className="absolute left-3 top-[13px] h-4 w-4 text-muted-foreground/60 pointer-events-none z-10 transition-colors" />
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            placeholder="••••••••"
            className={cn(
              "pl-9",
              errors.password &&
                "border-error/60 focus-visible:border-error focus-visible:ring-error/20",
            )}
            {...register("password")}
          />
        </div>
        {errors.password && (
          <p className="flex items-center gap-1 text-xs text-error animate-[auth-fade-up_0.2s_ease-out_both]">
            <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
            {errors.password.message}
          </p>
        )}
      </div>

      {/* Remember me — stagger slot 5 */}
      <div className="auth-animate-field-5 flex items-center gap-2">
        <Checkbox
          id="login-remember"
          checked={rememberMe}
          onCheckedChange={(checked) =>
            setValue("rememberMe", checked === true)
          }
        />
        <label
          htmlFor="login-remember"
          className="text-sm text-muted-foreground cursor-pointer select-none transition-colors hover:text-foreground"
        >
          Remember me
        </label>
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
          <p className="text-sm leading-snug text-error">{formError}</p>
        </div>
      )}

      {/* Submit + footer link */}
      <div className="auth-animate-actions space-y-4">
        <Button
          type="submit"
          className="w-full"
          isLoading={loginMutation.isPending}
          disabled={loginMutation.isPending || rateLimitCooldown}
        >
          {rateLimitCooldown ? "Too many attempts — wait 30s" : "Sign in"}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-medium text-primary transition-colors duration-150 hover:text-accent-foreground"
          >
            Sign up
          </Link>
        </p>
      </div>
    </form>
  );
}
