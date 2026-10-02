"use client";

import { Suspense, useEffect, useState } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

function ResetPasswordContent() {
  const [credentials, setCredentials] = useState<{
    email: string;
    code: string;
  } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Read and immediately clear the reset credentials from sessionStorage.
    // They are never placed in the URL — this prevents them appearing in
    // browser history, server logs, and referrer headers.
    const raw = sessionStorage.getItem("sonara_reset");
    sessionStorage.removeItem("sonara_reset");

    if (raw) {
      try {
        const parsed = JSON.parse(raw) as { email?: string; code?: string };
        if (parsed.email && parsed.code) {
          setCredentials({ email: parsed.email, code: parsed.code });
        }
      } catch {
        // malformed — treat as missing
      }
    }
    setReady(true);
  }, []);

  if (!ready) return null;

  return (
    <AuthCard
      kicker="New password"
      title="Set new password"
      description="Make it unique to Sonara. You’ll use this next time you sign in with email."
    >
      <ResetPasswordForm
        email={credentials?.email ?? ""}
        code={credentials?.code ?? ""}
      />
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordContent />
    </Suspense>
  );
}
