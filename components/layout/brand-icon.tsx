"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface BrandIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export function BrandIcon({ size = 28, className, ...props }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      {...props}
    >
      <rect width="32" height="32" rx="8" fill="var(--primary)" />
      <path
        d="M8 16V16.01M12 11V21M16 7V25M20 12V20M24 15V17"
        stroke="var(--primary-foreground)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
