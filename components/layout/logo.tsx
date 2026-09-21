import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { BrandLogo } from "./brand-logo";

export interface LogoProps extends React.HTMLAttributes<HTMLAnchorElement> {
  showText?: boolean;
  size?: number;
}

export function Logo({ showText = true, size = 30, className, ...props }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 font-bold tracking-tight text-foreground transition-opacity hover:opacity-90",
        className,
      )}
      {...props}
    >
      <BrandLogo size={size} alt="Sonara" />
      {showText && (
        <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent">
          Sonara
        </span>
      )}
    </Link>
  );
}