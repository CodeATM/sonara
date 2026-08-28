"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Check } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

type BillingCycle = "monthly" | "yearly";

const plans = [
  {
    name: "Starter",
    description: "For solo creators getting started",
    monthly: 0,
    yearly: 0,
    cta: "Get started free",
    href: "/register",
    featured: false,
    features: [
      "4 content transformations / month",
      "X & Instagram ingestion",
      "Article & newsletter output",
      "Basic voice matching",
      "Export as Markdown",
    ],
  },
  {
    name: "Pro",
    description: "For active creators who publish weekly",
    monthly: 29,
    yearly: 24,
    cta: "Start free trial",
    href: "/register",
    featured: true,
    features: [
      "Unlimited transformations",
      "X, Instagram & Twitter ingestion",
      "Article, podcast & newsletter output",
      "Advanced voice matching",
      "Scheduling & auto-publish",
      "Priority support",
    ],
  },
  {
    name: "Team",
    description: "For small content teams & agencies",
    monthly: 79,
    yearly: 66,
    cta: "Contact sales",
    href: "/register",
    featured: false,
    features: [
      "Everything in Pro",
      "5 team members",
      "Workspace & brand profiles",
      "Custom voice models",
      "API access",
      "SSO & audit logs",
    ],
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: EASE },
  },
};

export function Pricing() {
  const [billing, setBilling] = useState<BillingCycle>("monthly");

  return (
    <section id="pricing" className="mx-auto max-w-6xl px-6 py-24">
      <motion.div
        className="flex flex-col items-center gap-4 text-center mb-12"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium tracking-widest uppercase text-muted-foreground">
          Pricing
        </span>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tighter text-foreground">
          Simple, transparent pricing
        </h2>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          Start free. Upgrade when you&apos;re ready.
        </p>

        {/* Billing toggle */}
        <div className="inline-flex items-center gap-1 rounded-full border border-border bg-card p-1 mt-4">
          <button
            onClick={() => setBilling("monthly")}
            className={`lp-pricing-toggle rounded-full px-4 py-1.5 text-sm font-medium ${
              billing === "monthly"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBilling("yearly")}
            className={`lp-pricing-toggle rounded-full px-4 py-1.5 text-sm font-medium ${
              billing === "yearly"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Yearly
            <span className="ml-1.5 text-[10px] font-semibold text-success">
              Save 17%
            </span>
          </button>
        </div>
      </motion.div>

      <motion.div
        className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
      >
        {plans.map((plan) => {
          const price = billing === "monthly" ? plan.monthly : plan.yearly;
          return (
            <motion.div
              key={plan.name}
              variants={cardVariants}
              className={`rounded-xl p-6 bg-card border flex flex-col ${
                plan.featured
                  ? "border-2 border-primary/40 relative"
                  : "border-border"
              }`}
              style={
                plan.featured
                  ? {
                      boxShadow:
                        "0 0 0 1px rgba(139,92,246,0.08), 0 12px 32px rgba(139,92,246,0.08)",
                    }
                  : undefined
              }
            >
              {plan.featured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-0.5 text-[10px] font-bold text-primary-foreground tracking-wide uppercase">
                  Most popular
                </div>
              )}
              <div className="mb-6">
                <p className="text-sm font-semibold text-foreground mb-1">
                  {plan.name}
                </p>
                <p className="text-xs text-muted-foreground mb-4">
                  {plan.description}
                </p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-foreground tracking-tight">
                    ${price}
                  </span>
                  {price > 0 && (
                    <span className="text-sm text-muted-foreground">
                      /mo{billing === "yearly" ? " billed yearly" : ""}
                    </span>
                  )}
                  {price === 0 && (
                    <span className="text-sm text-muted-foreground">forever</span>
                  )}
                </div>
              </div>

              <Link
                href={plan.href}
                className={`w-full rounded-lg px-5 py-2.5 text-sm font-semibold text-center transition-all duration-200 active:scale-[0.985] ${
                  plan.featured
                    ? "bg-primary text-primary-foreground hover:opacity-90 shadow-sm shadow-primary/25"
                    : "bg-muted text-foreground border border-border hover:border-strong-border"
                }`}
              >
                {plan.cta}
              </Link>

              <div className="border-t border-border mt-6 pt-6 space-y-3">
                {plan.features.map((f) => (
                  <div key={f} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <span className="text-xs text-muted-foreground">{f}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}
