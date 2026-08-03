# Sonara Engineering Principles

These principles govern every decision in the Sonara codebase.

---

## 1. KISS (Keep It Simple, Stupid)

- Implement the simplest solution that completely satisfies requirements.
- Prefer readable, clean logic over complex, clever abstractions.
- Avoid introducing utility libraries if standard TypeScript or Web APIs solve the problem natively.

---

## 2. DRY (Don't Repeat Yourself)

- Never duplicate UI components, API fetchers, hooks, schemas, or styling definitions.
- Extract common logic into shared primitives only when natural duplication occurs (not prematurely).

---

## 3. Composition First

- Prefer composition over inheritance or monolith components.
- Build small, single-purpose components (`CardHeader`, `CardTitle`, `CardContent`) that combine smoothly.

---

## 4. Consistency Over Novelty

- Always use existing architectural patterns before introducing a new paradigm.
- If a problem is already solved by React, Next.js, Radix UI, or Tailwind CSS v4, use the established solution.

---

## 5. Pragmatic File Organization

- Keep related code together.
- Do NOT create fragmented `Button.types.ts`, `Button.styles.ts`, `Button.utils.ts` files. Keep standard primitives contained in single clean files (`components/ui/button.tsx`).
