import { env } from "@/lib/env";

/**
 * Public site metadata, used only for SEO/metadata (server components). Values
 * derive from the validated client-safe environment (`NEXT_PUBLIC_APP_URL`).
 * Never add secret or per-user data here — this object shape can end up in
 * rendered HTML metadata.
 */
export const siteConfig = {
  name: "Sonara",
  description:
    "Next-generation audio, podcasting, and media processing platform dashboard.",
  url: env.NEXT_PUBLIC_APP_URL,
  ogImage: "https://sonara.app/og.png",
  links: {
    github: "https://github.com/sonara/sonara",
    docs: "/docs",
  },
  nav: {
    main: [
      { title: "Overview", href: "/", icon: "LayoutDashboard" },
      { title: "System Testbed", href: "#system-testbed", icon: "FlaskConical" },
      { title: "Documentation", href: "#docs", icon: "BookOpen" },
    ],
  },
} as const;

export type SiteConfig = typeof siteConfig;