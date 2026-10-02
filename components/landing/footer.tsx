"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";

const columns = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "#how-it-works" },
      { label: "Features", href: "#product" },
      { label: "Create", href: "#create" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "#" },
      { label: "Templates", href: "#" },
      { label: "Status", href: "#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "#" },
      { label: "Terms", href: "#" },
      { label: "Security", href: "#" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-20 px-4 pb-8 sm:mt-28 sm:px-6 lg:mt-32">
      <div className="mx-auto max-w-6xl rounded-3xl border border-border bg-card/50 px-6 py-14 sm:px-10 sm:py-16">
        <div className="grid gap-12 md:grid-cols-5">
          <div className="space-y-4 md:col-span-2">
            <Link
              href="/"
              aria-label="Sonara home"
              className="flex w-fit items-center gap-2.5 transition-opacity duration-200 hover:opacity-80"
            >
              <BrandLogo size={24} animated alt="" />
              <span className="text-sm font-bold tracking-tight text-foreground">Sonara</span>
            </Link>
            <p className="max-w-xs text-[13px] leading-relaxed text-muted-foreground">
              Everything you discover, anything you can create. Sonara turns scattered ideas into
              articles, threads, newsletters, and podcasts.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title} className="space-y-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground">
                {col.title}
              </p>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-[13px] text-muted-foreground transition-colors duration-150 hover:text-foreground"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 border-t border-border pt-8">
          <p className="text-[12px] text-muted-foreground">
            &copy; {new Date().getFullYear()} Sonara, Inc. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
