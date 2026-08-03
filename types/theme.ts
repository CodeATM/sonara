export type ThemeMode = "light" | "dark" | "system";

export interface ColorToken {
  name: string;
  variable: string;
  description: string;
}

export type DesignTokenCategory =
  | "base"
  | "brand"
  | "feedback"
  | "sidebar"
  | "chart";
