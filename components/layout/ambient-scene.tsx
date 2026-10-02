import { FileText, Globe, Mail, Mic } from "lucide-react";
import { cn } from "@/lib/utils";
import { XLogo, LinkedInLogo, SubstackLogo } from "@/components/landing/source-icons";
import { BrandIcon } from "@/components/layout/brand-icon";

const FLOATING = [
  { key: "x", className: "left-[8%] top-[22%] son-float", node: <XLogo className="h-5 w-5" /> },
  { key: "sub", className: "left-[18%] bottom-[18%] son-float-slow", node: <SubstackLogo className="h-5 w-5 text-[#ff6719]" /> },
  { key: "li", className: "right-[12%] top-[18%] son-float", node: <LinkedInLogo className="h-5 w-5 text-[#0a66c2]" /> },
  { key: "web", className: "right-[22%] bottom-[24%] son-float-slow", node: <Globe className="h-5 w-5 text-primary" /> },
  { key: "mail", className: "left-[42%] top-[12%] son-float", node: <Mail className="h-5 w-5 text-primary" /> },
  { key: "mic", className: "right-[40%] bottom-[14%] son-float-slow", node: <Mic className="h-5 w-5 text-primary" /> },
  { key: "doc", className: "left-[6%] top-[58%] son-float", node: <FileText className="h-5 w-5 text-primary" /> },
] as const;

export function AmbientScene({
  tone = "default",
  className,
}: {
  tone?: "default" | "error";
  className?: string;
}) {
  const wash =
    tone === "error"
      ? "radial-gradient(circle at 50% 42%, color-mix(in srgb, var(--error) 12%, transparent) 0%, transparent 62%)"
      : "radial-gradient(ellipse at 50% 0%, color-mix(in srgb, var(--primary) 16%, transparent) 0%, transparent 58%)";

  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden="true">
      <div className="absolute inset-0 lp-gradient-bg" />
      <div className="absolute inset-0" style={{ background: wash }} />

      <div
        className="absolute inset-0 dark:opacity-[0.08]"
        style={{
          backgroundImage: "radial-gradient(var(--foreground) 0.8px, transparent 0.8px)",
          backgroundSize: "22px 22px",
          opacity: 0.05,
        }}
      />

      <div className="absolute -left-24 top-16 hidden h-[340px] w-[340px] rounded-full border border-dashed border-primary/20 sm:block" />
      <div className="absolute -right-16 bottom-10 hidden h-[280px] w-[280px] rounded-full border border-dashed border-primary/15 sm:block" />

      <div className="absolute left-1/2 top-[18%] hidden -translate-x-1/2 lg:block">
        <span className="relative grid h-16 w-16 place-items-center">
          <span className="son-ring absolute inset-0 rounded-2xl border border-primary/25" />
          <span className="son-ring absolute inset-0 rounded-2xl border border-primary/15" style={{ animationDelay: "1.1s" }} />
          <BrandIcon size={44} className="rounded-xl" />
        </span>
      </div>

      {FLOATING.map((item) => (
        <span
          key={item.key}
          className={cn(
            "absolute hidden h-12 w-12 place-items-center rounded-full border border-border bg-card/80 shadow-sm backdrop-blur-sm md:grid",
            item.className,
          )}
        >
          {item.node}
        </span>
      ))}
    </div>
  );
}
