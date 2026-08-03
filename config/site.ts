export const siteConfig = {
  name: "Sonara",
  description:
    "Next-generation audio, podcasting, and media processing platform dashboard.",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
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
};

export type SiteConfig = typeof siteConfig;
