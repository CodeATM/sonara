import * as React from "react";

export function AuthDivider() {
  return (
    <div className="relative flex items-center gap-3 py-1" aria-hidden="true">
      <div className="h-px flex-1 bg-border" />
      <span className="text-xs text-muted-foreground/60 select-none">or</span>
      <div className="h-px flex-1 bg-border" />
    </div>
  );
}
