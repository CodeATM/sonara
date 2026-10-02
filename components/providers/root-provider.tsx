"use client";

import React from "react";
import { ThemeProvider } from "./theme-provider";
import { QueryProvider } from "./query-provider";
import { ToastProvider } from "./toast-provider";
import { StoreHydrator } from "./store-hydrator";
import { WakeBackend } from "./wake-backend";

export function RootProvider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <QueryProvider>
        <StoreHydrator />
        <WakeBackend />
        {children}
        <ToastProvider />
      </QueryProvider>
    </ThemeProvider>
  );
}

