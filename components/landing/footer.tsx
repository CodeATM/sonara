"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";

const columns = [
  {
    title: "Product",
    links: ["How it works", "Features", "Pricing", "Changelog"],
  },
  {
    title: "Resources",
    links: ["Documentation", "Templates", "API", "Status"],
  },
  {
    title: "Legal",
    links: ["Privacy", "Terms", "Security"],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-6xl px-6 py-16">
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
                  <li key={l}>
                    <Link
                      href="#"
                      className="text-[13px] text-muted-foreground transition-colors duration-150 hover:text-foreground"
                    >
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
          <p className="text-[12px] text-muted-foreground">
            &copy; {new Date().getFullYear()} Sonara, Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
            </span>
            <span className="text-[12px] font-mono text-muted-foreground">
              All systems operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}