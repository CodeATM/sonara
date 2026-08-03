import * as React from "react";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AuthCardProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function AuthCard({
  title,
  description,
  children,
  className,
}: AuthCardProps) {
  return (
    <Card
      className={cn(
        "auth-animate-card w-full border-border bg-card",
        "shadow-xl shadow-black/10 dark:shadow-black/40",
        // Inset top-highlight edge common to premium SaaS surfaces
        "ring-1 ring-inset ring-white/[0.06] dark:ring-white/[0.05]",
        "transition-shadow duration-300 hover:shadow-2xl hover:shadow-black/15 dark:hover:shadow-black/50",
        className,
      )}
    >
      <CardHeader className="space-y-1 pb-4 pt-6">
        <CardTitle className="text-xl font-semibold tracking-tight text-foreground">
          {title}
        </CardTitle>
        {description && (
          <CardDescription className="text-sm leading-relaxed text-muted-foreground">
            {description}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className="pb-6">{children}</CardContent>
    </Card>
  );
}
