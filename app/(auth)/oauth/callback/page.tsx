"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";

function OAuthCallbackContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");
  const message = searchParams.get("message");

  const title = error ? "Sign in with Google failed" : "Authentication complete";
  const description = error
    ? message || "Google did not complete the sign-in."
    : "You can close this tab and return to the dashboard.";

  return (
    <AuthCard title={title} description={description} kicker={error ? "Google failed" : "Google connected"}>
      <Button asChild variant="outline" className="w-full">
        <Link href={error ? "/login" : "/dashboard"}>
          {error ? "Back to sign in" : "Go to dashboard"}
        </Link>
      </Button>
    </AuthCard>
  );
}

export default function OAuthCallbackPage() {
  return (
    <Suspense>
      <OAuthCallbackContent />
    </Suspense>
  );
}
