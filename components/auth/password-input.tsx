"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { calculatePasswordStrength } from "@/lib/password-strength";

export interface PasswordInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  showStrengthIndicator?: boolean;
}

const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    { className, showStrengthIndicator = false, value, onChange, ...props },
    ref,
  ) => {
    const [visible, setVisible] = React.useState(false);
    const [internalValue, setInternalValue] = React.useState(
      (value as string) ?? "",
    );

    const currentValue = value !== undefined ? (value as string) : internalValue;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setInternalValue(e.target.value);
      onChange?.(e);
    };

    const strength = showStrengthIndicator
      ? calculatePasswordStrength(currentValue)
      : null;

    const segmentColour = (index: number): string => {
      if (!strength || strength.score === 0 || index >= strength.score) {
        return "bg-border";
      }
      switch (strength.colour) {
        case "error":   return "bg-error";
        case "warning": return "bg-warning";
        case "primary": return "bg-primary";
        case "success": return "bg-success";
        default:        return "bg-muted-foreground";
      }
    };

    return (
      <div className="w-full space-y-2">
        <div className="relative">
          <Input
            type={visible ? "text" : "password"}
            className={cn("pr-10", className)}
            ref={ref}
            value={value}
            onChange={handleChange}
            {...props}
          />
          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible((v) => !v)}
            className={cn(
              "absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-0.5",
              "text-muted-foreground/60 transition-all duration-150",
              "hover:text-foreground hover:bg-accent",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
            )}
            tabIndex={0}
          >
            {visible ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {showStrengthIndicator && strength && currentValue.length > 0 && (
          <div
            className="space-y-1.5"
            aria-live="polite"
            aria-label={`Password strength: ${strength.label || "none"}`}
          >
            <div className="flex gap-1">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "h-1 flex-1 rounded-full transition-all duration-500 ease-out",
                    segmentColour(i),
                  )}
                  style={{
                    transitionDelay: `${i * 40}ms`,
                  }}
                />
              ))}
            </div>
            {strength.label && (
              <p
                className={cn("text-xs font-medium transition-colors duration-300", {
                  "text-error":   strength.colour === "error",
                  "text-warning": strength.colour === "warning",
                  "text-primary": strength.colour === "primary",
                  "text-success": strength.colour === "success",
                })}
              >
                {strength.label}
              </p>
            )}
          </div>
        )}
      </div>
    );
  },
);
PasswordInput.displayName = "PasswordInput";

export { PasswordInput };
