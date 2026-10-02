import * as React from "react";
import { AuthNavbar } from "@/components/layout/auth-navbar";
import { AuthStage } from "@/components/auth/auth-stage";

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[minmax(280px,1.05fr)_minmax(0,0.95fr)]">
      <AuthStage />

      <div className="relative flex min-h-screen flex-col">
        <AuthNavbar />
        <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-16 sm:px-10">
          <div className="w-full max-w-[400px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
