"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const navLinks = [
  { label: "Product", href: "#product" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Create", href: "#create" },
];

export function Nav() {
  const { scrollY } = useScroll();
  const shadow = useTransform(scrollY, [0, 48], [0.04, 0.16]);
  const boxShadow = useTransform(
    shadow,
    (v) => `0 10px 40px -16px rgba(15, 23, 42, ${v})`,
  );

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4 sm:px-6 sm:pt-5"
      initial={{ opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="flex h-14 w-full max-w-5xl items-center justify-between gap-3 rounded-2xl border border-border bg-background/80 px-2.5 pl-4 backdrop-blur-xl"
        style={{ boxShadow }}
      >
        <Link
          href="/"
          aria-label="Sonara home"
          className="flex min-w-0 items-center gap-2 transition-opacity duration-200 hover:opacity-80"
        >
          <BrandLogo size={24} animated alt="" />
          <span className="text-[15px] font-bold tracking-tight text-foreground">Sonara</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="rounded-lg px-3.5 py-1.5 text-[13px] text-muted-foreground transition-colors duration-200 hover:bg-muted/70 hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Link
            href="/login"
            className="hidden rounded-full px-3 py-1.5 text-[13px] text-muted-foreground transition-colors duration-200 hover:text-foreground sm:block"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center rounded-lg bg-foreground px-4 py-2 text-[13px] font-semibold text-background transition-all duration-200 hover:opacity-90 active:scale-[0.985]"
          >
            Start creating
          </Link>
        </div>
      </motion.div>
    </motion.header>
  );
}
