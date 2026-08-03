"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { RotateCcw, ArrowLeft, AlertTriangle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Uncaught application error:", error);
  }, [error]);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4">

      {/* Ambient orb — error-tinted */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--error) 8%, transparent) 0%, transparent 65%)",
        }}
      />

      {/* Subtle grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.015] dark:opacity-[0.025]"
        style={{
          backgroundImage:
            "linear-gradient(var(--foreground) 1px, transparent 1px), linear-gradient(90deg, var(--foreground) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-6 text-center">

        {/* Logo */}
        <Link href="/" className="transition-opacity hover:opacity-80">
          <Image
            src="/logo.png"
            alt="Sonara"
            width={44}
            height={44}
            className="rounded-xl"
            priority
          />
        </Link>

        {/* Error badge */}
        <div className="flex items-center gap-2 rounded-full border border-error/20 bg-error/[0.06] px-3.5 py-1.5">
          <AlertTriangle className="h-3.5 w-3.5 text-error" aria-hidden="true" />
          <span className="text-xs font-semibold text-error tracking-wide">
            Something went wrong
          </span>
        </div>

        {/* Heading + description */}
        <div className="space-y-3 max-w-sm">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Unexpected error
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            An error occurred while rendering this page. You can try again or
            return home — our team has been notified.
          </p>
          {error.digest && (
            <p className="font-mono text-xs text-muted-foreground/50">
              ref: {error.digest}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <Button onClick={reset} className="gap-2 px-6">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try again
          </Button>
          <Button asChild variant="ghost" className="gap-2 text-muted-foreground">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Go home
            </Link>
          </Button>
        </div>

      </div>
    </div>
  );
}
