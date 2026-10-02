"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/layout/brand-logo";
import { AmbientScene } from "@/components/layout/ambient-scene";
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
      <AmbientScene tone="error" />

      <div className="relative z-10 flex flex-col items-center gap-6 text-center">
        <Link href="/" className="transition-opacity hover:opacity-80">
          <BrandLogo size={56} alt="Sonara" />
        </Link>

        <div className="flex items-center gap-2 rounded-full border border-error/20 bg-error/[0.06] px-3.5 py-1.5 backdrop-blur-sm">
          <AlertTriangle className="h-3.5 w-3.5 text-error" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wide text-error">
            Something went wrong
          </span>
        </div>

        <div className="max-w-sm space-y-3">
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
