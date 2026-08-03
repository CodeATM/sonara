# Component Guidelines & Standards

All components in Sonara follow consistent patterns for styling, variants, props, and accessibility.

---

## Component Anatomy Pattern

Every primitive in `components/ui/` follows this layout:

```tsx
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const componentVariants = cva(
  "base-styles-here",
  {
    variants: {
      variant: {
        default: "variant-default-styles",
        outline: "variant-outline-styles",
      },
      size: {
        default: "h-9 px-4",
        sm: "h-8 px-3 text-xs",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ComponentProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof componentVariants> {}

const Component = React.forwardRef<HTMLDivElement, ComponentProps>(
  ({ className, variant, size, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(componentVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Component.displayName = "Component";

export { Component, componentVariants };
```

---

## Accessibility Standards

1. **Focus Ring**: Every interactive element must support visible focus (`focus-visible:ring-2 focus-visible:ring-ring`).
2. **ARIA Attributes**: Use Radix UI primitives for dialogs, popovers, select, tabs, and switches to ensure proper `role`, `aria-expanded`, `aria-controls`, and `aria-hidden` attributes.
3. **Screen Readers**: Include `.sr-only` text labels for icon-only buttons.
4. **Keyboard Navigation**: Dialogs and drawers must handle `Escape` key close and maintain focus trap.
