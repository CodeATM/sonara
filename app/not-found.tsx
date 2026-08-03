import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4">

      {/* Ambient orb — same as auth pages */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(circle, var(--accent-soft) 0%, transparent 65%)",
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

        {/* 404 badge */}
        <div className="flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 shadow-sm">
          <Compass className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span className="text-xs font-semibold text-muted-foreground tracking-wide">
            404 — Page not found
          </span>
        </div>

        {/* Heading */}
        <div className="space-y-3 max-w-sm">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Nothing here
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
            Double-check the URL or head back to safety.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <Button asChild className="gap-2 px-6">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Go home
            </Link>
          </Button>
          <Button asChild variant="ghost" className="text-muted-foreground">
            <Link href="/login">Sign in</Link>
          </Button>
        </div>

      </div>
    </div>
  );
}
