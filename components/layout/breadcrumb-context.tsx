"use client";

import React, { createContext, useContext } from "react";

interface BreadcrumbContextValue {
  labels: Record<string, string>;
  setLabel: (path: string, label: string) => void;
}

export const BreadcrumbContext = createContext<BreadcrumbContextValue>({
  labels: {},
  setLabel: () => {},
});

export function useSetBreadcrumbLabel() {
  return useContext(BreadcrumbContext).setLabel;
}
