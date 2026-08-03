# Project Structure & Architecture

Sonara uses a intuitive folder organization. Every file has a clear, non-ambiguous home.

```
Sonara/
├── app/                        # Next.js App Router routes & layout boundaries
│   ├── layout.tsx              # Root HTML layout with providers & DM Sans font
│   ├── page.tsx                # Index landing & architecture testbed showcase
│   ├── loading.tsx             # Root suspense skeleton fallback
│   ├── error.tsx               # Root error boundary fallback
│   ├── global-error.tsx        # Catch-all HTML layout error boundary
│   └── not-found.tsx           # Custom 404 page
├── components/
│   ├── ui/                     # Shared UI primitives (Buttons, Inputs, Cards, etc.)
│   ├── layout/                 # Structural shells (Logo, BrandIcon, PageContainer, ThemeToggle)
│   └── providers/              # Global React Context providers (Theme, Query, Toast, Root)
├── config/                     # Application & metadata configuration (site.ts)
├── docs/                       # Engineering handbook & platform documentation
├── hooks/                      # Global custom hooks (useMounted, useDebounce, useMediaQuery)
├── lib/                        # Core utilities & initializers (cn, env, query-client)
├── schemas/                    # Zod validation schemas (env, common pagination/search)
├── services/                   # Type-safe API client and query key factories
├── styles/                     # CSS design tokens & Tailwind v4 `@import` (globals.css)
├── types/                      # Global TypeScript interface definitions (common.ts, theme.ts)
└── utils/                      # Pure helper utility functions (format.ts, date.ts)
```

---

## File Placement Rules

1. **New UI Primitives**: Place in `components/ui/` (e.g., `components/ui/progress.tsx`).
2. **Page Shells / Header / Footer**: Place in `components/layout/`.
3. **Feature Modules** (Future): Create subfolders inside `app/(dashboard)/<module-name>` and feature-specific components inside `components/features/<module-name>/`.
4. **Shared Types**: Place in `types/`.
5. **API Calls**: Wrap in `services/api-client.ts` and define Query keys in `services/query-factory.ts`.
6. **Form Validation**: Create Zod schemas in `schemas/`.
