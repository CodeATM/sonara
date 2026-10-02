import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/layout/brand-logo";
import { AmbientScene } from "@/components/layout/ambient-scene";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4">
      <AmbientScene />

      <div className="relative z-10 flex flex-col items-center gap-6 text-center">
        <Link href="/" className="transition-opacity hover:opacity-80">
          <BrandLogo size={56} alt="Sonara" />
        </Link>

        <div className="flex items-center gap-2 rounded-full border border-border bg-card/80 px-3.5 py-1.5 shadow-sm backdrop-blur-sm">
          <Compass className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wide text-muted-foreground">
            404 — Page not found
          </span>
        </div>

        <div className="max-w-sm space-y-3">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Nothing here
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
            Double-check the URL or head back to safety.
          </p>
        </div>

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
