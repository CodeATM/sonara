import * as React from "react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function AuthNavbar() {
  return (
    <header className="absolute inset-x-0 top-0 z-20 flex h-14 items-center justify-between px-6">
      <Logo />
      <ThemeToggle />
    </header>
  );
}
