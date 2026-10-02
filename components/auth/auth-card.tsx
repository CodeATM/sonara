import * as React from "react";
import { cn } from "@/lib/utils";

interface AuthCardProps {
  kicker?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function AuthCard({
  kicker = "Account",
  title,
  description,
  children,
  className,
}: AuthCardProps) {
  return (
    <div className={cn("auth-animate-card w-full", className)}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">{kicker}</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tighter text-foreground sm:text-[34px]">
        {title}
      </h1>
      {description && (
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{description}</p>
      )}
      <div className="mt-8">{children}</div>
    </div>
  );
}
