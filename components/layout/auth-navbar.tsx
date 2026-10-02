import * as React from "react";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function AuthNavbar() {
  return (
    <header className="relative z-20 flex h-16 items-center justify-between px-5 sm:px-10">
      <div className="lg:hidden">
        <Logo size={26} />
      </div>
      <div className="hidden lg:block">
        <Link
          href="/"
          className="text-[13px] text-muted-foreground transition-colors hover:text-foreground"
        >
          ← Back to home
        </Link>
      </div>
      <ThemeToggle />
    </header>
  );
}
