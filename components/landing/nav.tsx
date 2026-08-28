"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const navLinks = [
  { label: "Product", href: "#product" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  const bgOpacity = useTransform(scrollY, [0, 80], [0, 0.85]);
  const borderOpacity = useTransform(scrollY, [0, 80], [0, 1]);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 h-16"
      initial={{ opacity: 0, y: -20 }}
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
          className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
        >
          <Image
            src="/logo.png"
            alt="Sonara"
            width={28}
            height={28}
            className="rounded-lg"
            priority
          />
          <span className="text-base font-bold tracking-tight text-foreground">
            Sonara
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/login"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 hidden sm:block"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-full px-5 py-2 text-sm font-semibold bg-primary text-primary-foreground transition-all duration-200 hover:opacity-90 active:scale-[0.985] shadow-sm shadow-primary/25"
          >
            Join waitlist
          </Link>
        </div>
      </div>
    </motion.header>
  );
}
