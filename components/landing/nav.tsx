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
  const bgOpacity = useTransform(scrollY, [0, 72], [0, 0.82]);
  const borderOpacity = useTransform(scrollY, [0, 72], [0, 1]);

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 h-16"
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="absolute inset-0 backdrop-blur-xl"
        style={{
          backgroundColor: useTransform(
            bgOpacity,
            (v) => `color-mix(in srgb, var(--background) ${v * 100}%, transparent)`,
          ),
          borderBottom: useTransform(
            borderOpacity,
            (v) => `1px solid color-mix(in srgb, var(--border) ${v * 100}%, transparent)`,
          ),
        }}
      />
      <div className="relative mx-auto flex h-full max-w-6xl items-center justify-between px-6">
        <Link
          href="/"
          aria-label="Sonara home"
          className="flex items-center gap-2 transition-opacity duration-200 hover:opacity-80"
        >
          <BrandLogo size={26} animated alt="" />
          <span className="text-[15px] font-bold tracking-tight text-foreground">Sonara</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-[13px] text-muted-foreground transition-colors duration-200 hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link
            href="/login"
            className="hidden text-[13px] text-muted-foreground transition-colors duration-200 hover:text-foreground sm:block"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="group inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-[13px] font-semibold text-primary-foreground transition-all duration-200 hover:brightness-110 active:scale-[0.985]"
          >
            Start creating
          </Link>
        </div>
      </div>
    </motion.header>
  );
}