import * as React from "react";
import { cn } from "@/lib/utils";

export interface PageContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

export function PageContainer({
  title,
  description,
  action,
  children,
  className,
  ...props
}: PageContainerProps) {
  return (
    <div className={cn("container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8", className)} {...props}>
      {(title || description || action) && (
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b pb-6">
          <div className="space-y-1">
            {title && (
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                {title}
              </h1>
            )}
            {description && (
              <p className="text-sm text-muted-foreground max-w-2xl">
                {description}
              </p>
            )}
          </div>
          {action && <div className="flex items-center gap-3 shrink-0">{action}</div>}
        </div>
      )}
      <div>{children}</div>
    </div>
  );
}
