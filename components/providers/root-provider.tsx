"use client";

import React from "react";
import { ThemeProvider } from "./theme-provider";
import { QueryProvider } from "./query-provider";
import { ToastProvider } from "./toast-provider";
import { WorkspaceProvider } from "./workspace-store";

export function RootProvider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <QueryProvider>
        <WorkspaceProvider>
          {children}
          <ToastProvider />
        </WorkspaceProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}

