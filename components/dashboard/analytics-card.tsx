"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

export interface AnalyticsCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  metric: string | number;
  metadata?: string;
  linkText?: string;
  linkHref?: string;
  onLinkClick?: () => void;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  trend?: {
    value: string;
    isPositive?: boolean;
  };
  chart?: React.ReactNode;
}

export function AnalyticsCard({
  title,
  metric,
  metadata,
  linkText,
  linkHref = "#",
  onLinkClick,
  icon,
  badge,
  trend,
  chart,
  className,
  children,
  ...props
}: AnalyticsCardProps) {
  const isExternal = linkHref.startsWith("http");
  const LinkComponent = linkHref === "#" ? "button" : isExternal ? "a" : Link;

  return (
    <Card
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden border-border/40 bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-border/80 hover:shadow-md",
        className
      )}
      {...props}
    >
      <CardContent className="p-0 flex flex-col h-full justify-between gap-4.5">
        
        {/* Header & Metrics */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {title}
            </span>
            <div className="flex items-center gap-2">
              {trend && (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-xs font-medium",
                    trend.isPositive !== false
                      ? "text-success bg-success/10"
                      : "text-destructive bg-destructive/10"
                  )}
                >
                  {trend.isPositive !== false ? (
                    <ArrowUpRight className="h-3 w-3 stroke-[2.5]" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 stroke-[2.5]" />
                  )}
                  {trend.value}
                </span>
              )}
              {badge}
              {icon && <div className="text-muted-foreground/60">{icon}</div>}
            </div>
          </div>

          {/* Metric */}
          <div className="space-y-1.5">
            <h3 className="text-3xl font-bold tracking-tight text-foreground leading-none">
              {metric}
            </h3>
            {metadata && (
              <p className="text-xs text-muted-foreground font-medium">
                {metadata}
              </p>
            )}
          </div>
        </div>

        {/* Dynamic Visualizations Slot */}
        {chart && <div className="w-full">{chart}</div>}

        {/* Additional custom content inside card */}
        {children && <div className="w-full">{children}</div>}

        {/* Footer Navigation Link */}
        {linkText && (
          <div className="border-t border-border/10 pt-3 mt-auto">
            <LinkComponent
              href={linkHref}
              onClick={onLinkClick}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary/80 transition-colors group-hover:gap-1.5 cursor-pointer bg-transparent border-0 p-0 align-baseline"
            >
              <span>{linkText}</span>
              <span className="transition-transform duration-150 group-hover:translate-x-0.5">
                &rarr;
              </span>
            </LinkComponent>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
