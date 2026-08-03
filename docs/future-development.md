# Future Feature Module Integration Guide

This guide details how future engineers can build new modules (such as Podcasts, Media Library, Analytics, AI Studio, Teams, Billing) on top of the Phase 0 platform without modifying the existing architecture.

---

## Step-by-Step Module Creation Workflow

### Step 1: Define Module Schemas & Types
1. Create `schemas/<module-name>.ts` with Zod schemas for forms, filters, and request payloads.
2. Create `types/<module-name>.ts` for TypeScript domain interfaces.

### Step 2: Register Query Keys & Service API
1. Add new query key namespace to `services/query-factory.ts`.
2. Create `services/<module-name>.ts` utilizing `apiClient` from `services/api-client.ts`.

### Step 3: Create Feature Components
1. Create folder `components/features/<module-name>/`.
2. Build domain components utilizing existing UI primitives from `components/ui/`.
3. Wrap layout using `PageContainer` from `components/layout/page-container.tsx`.

### Step 4: Add App Router Route
1. Create `app/(dashboard)/<module-name>/page.tsx`.
2. Add navigation item in `config/site.ts`.

---

## Architecture Checklist for New Features

- [ ] Consumes semantic design tokens (`bg-card`, `text-foreground`, `border-border`).
- [ ] Zod schema validates form inputs and API payloads.
- [ ] TanStack Query handles server state and caching.
- [ ] Strict TypeScript checks pass with zero `any` types.
- [ ] Mobile responsive layout supported via standard Tailwind CSS v4 breakpoints.
