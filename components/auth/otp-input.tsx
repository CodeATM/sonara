"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  length?: number;
}

export function OtpInput({
  value,
  onChange,
  disabled = false,
  hasError = false,
  length = 6,
}: OtpInputProps) {
  const inputRefs = React.useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.padEnd(length, "").split("").slice(0, length);

  const focusAt = (index: number) => {
    inputRefs.current[Math.max(0, Math.min(length - 1, index))]?.focus();
  };

  const handleChange = (index: number, char: string) => {
    // Only accept alphanumeric characters (verification codes are 6-char A-Z0-9)
    const charValue = char.replace(/[^A-Za-z0-9]/g, "").slice(-1).toUpperCase();
    if (!charValue) return;

    const next = digits.slice();
    next[index] = charValue;
    const newVal = next.join("");
    onChange(newVal);

    // Advance focus
    if (index < length - 1) focusAt(index + 1);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const next = digits.slice();
      if (next[index]) {
        next[index] = "";
        onChange(next.join(""));
      } else if (index > 0) {
        next[index - 1] = "";
        onChange(next.join(""));
        focusAt(index - 1);
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusAt(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusAt(index + 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/[^A-Za-z0-9]/g, "")
      .toUpperCase()
      .slice(0, length);
    if (!pasted) return;
    const next = pasted.padEnd(length, "").split("").slice(0, length);
    onChange(next.join(""));
    focusAt(Math.min(pasted.length, length - 1));
  };

  return (
    <div
      className="flex items-center justify-center gap-2"
      role="group"
      aria-label="One-time passcode input"
    >
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => { inputRefs.current[i] = el; }}
          type="text"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          value={digits[i] ?? ""}
          disabled={disabled}
          aria-label={`Character ${i + 1} of ${length}`}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className={cn(
            // Base
            "h-12 w-11 rounded-xl border bg-card text-center text-lg font-semibold tracking-widest text-foreground",
            "shadow-sm transition-all duration-150 outline-none",
            // Placeholder slot when empty
            "placeholder:text-muted-foreground/30",
            // Hover
            "hover:border-strong-border",
            // Focus
            "focus:border-ring/70 focus:ring-2 focus:ring-ring/20 focus:shadow-[0_0_0_3px_var(--accent-soft)]",
            // Filled slot
            digits[i] && !hasError && "border-ring/40 bg-accent/30",
            // Error state
            hasError && "border-error/60 bg-error/[0.04] focus:border-error focus:ring-error/20 focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--error)_10%,transparent)]",
            // Disabled
            "disabled:cursor-not-allowed disabled:opacity-50",
          )}
        />
      ))}
    </div>
  );
}
