import * as React from "react";
import { AuthNavbar } from "@/components/layout/auth-navbar";

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <AuthNavbar />

      {/* Ambient background orbs — CSS variables only, no hardcoded hex */}
      <div
        aria-hidden="true"
        className="auth-orb pointer-events-none absolute left-1/2 top-1/3 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="auth-orb-delayed pointer-events-none absolute bottom-0 right-0 h-[400px] w-[400px] translate-x-1/4 translate-y-1/4 rounded-full"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--primary) 6%, transparent) 0%, transparent 70%)",
        }}
      />

      {/* Subtle grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.015] dark:opacity-[0.025]"
        style={{
          backgroundImage:
            "linear-gradient(var(--foreground) 1px, transparent 1px), linear-gradient(90deg, var(--foreground) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Centred card area, pushed below the navbar */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-12 pt-20">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
