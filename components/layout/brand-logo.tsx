import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * BrandLogo — the Sonara waveform mark.
 *
 * Theme-aware: black ink on light backgrounds, white ink on dark surfaces.
 * Two monochrome source images are stacked and toggled purely with CSS
 * (`dark:` variants), so there is no client JS and no hydration flicker.
 * The light/dark artwork have different intrinsic aspect ratios, so each
 * variant keeps its own height.
 */
const DIMS = {
  black: { w: 752, h: 530 },
  white: { w: 755, h: 453 },
} as const;

export interface BrandLogoProps {
  size?: number;
  animated?: boolean;
  alt?: string;
  className?: string;
}

export function BrandLogo({
  size = 28,
  animated = false,
  alt = "Sonara",
  className,
}: BrandLogoProps) {
  const hBlack = Math.round((size * DIMS.black.h) / DIMS.black.w);
  const hWhite = Math.round((size * DIMS.white.h) / DIMS.white.w);

  const inner = cn("shrink-0 object-contain", animated && "son-logo-wave", className);

  return (
    <span className="inline-flex leading-none" aria-hidden="true">
      <Image
        src="/logo-black.png"
        alt={alt}
        width={size}
        height={hBlack}
        sizes={`${size}px`}
        priority
        className={cn(inner, "dark:hidden")}
      />
      <Image
        src="/logo-white.png"
        alt={alt}
        width={size}
        height={hWhite}
        sizes={`${size}px`}
        priority
        className={cn(inner, "hidden dark:block")}
      />
    </span>
  );
}