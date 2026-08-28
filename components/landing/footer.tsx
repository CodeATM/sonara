"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

const columns = [
  {
    title: "Product",
    links: ["Features", "Workflow", "Pricing", "Changelog", "Roadmap"],
  },
  {
    title: "Company",
    links: ["About", "Blog", "Careers", "Press", "Contact"],
  },
  {
    title: "Resources",
    links: ["Documentation", "API", "Templates", "Status", "Support"],
  },
  {
    title: "Legal",
    links: ["Privacy", "Terms", "Security", "Cookies", "DPA"],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
            >
              <Image
                src="/logo.png"
                alt="Sonara"
                width={26}
                height={26}
                className="rounded-lg"
              />
              <span className="font-bold text-sm tracking-tight text-foreground">
                Sonara
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Content repurposing for creators. Turn social posts into articles,
              podcasts, and newsletters.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title} className="space-y-3">
              <p className="text-xs font-semibold tracking-widest uppercase text-foreground">
                {col.title}
              </p>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l}>
                    <Link
                      href="#"
                      className="text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground"
                    >
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-border">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Sonara, Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-60" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
            </span>
            <span className="text-xs font-mono text-muted-foreground">
              All systems operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
