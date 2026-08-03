"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface BrandIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export function BrandIcon({ size = 28, className, ...props }: BrandIconProps) {
  // useId gives a stable, unique id per instance — safe for SSR + hydration
  const id = React.useId();
  const gradId = `sg${id.replace(/:/g, "")}`;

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
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="hsl(262, 83%, 68%)" />
          <stop offset="100%" stopColor="hsl(217, 91%, 60%)" />
        </linearGradient>
      </defs>
      {/* Rounded square background */}
      <rect width="32" height="32" rx="8" fill={`url(#${gradId})`} />
      {/* Audio waveform — Sonara brand mark */}
      <path
        d="M8 16V16.01M12 11V21M16 7V25M20 12V20M24 15V17"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
