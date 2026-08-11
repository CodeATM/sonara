# Sonara Engineering Handbook & Documentation

Welcome to the **Sonara Dashboard Engineering Handbook**. This repository houses the complete engineering platform foundation designed to support long-term SaaS development for audio, podcasting, and media applications.

---

## Handbook Table of Contents

1. [🚀 Getting Started](getting-started.md)
   - Environment setup, installation, running dev server, build & lint commands.
2. [📁 Project Structure](project-structure.md)
   - Directory organization, architecture rules, file placement guidelines.
3. [🎨 Design System](design-system.md)
   - Semantic CSS design tokens, Light & Dark themes, typography scale, micro-animations.
4. [🧩 Component Guidelines](component-guidelines.md)
   - Reusable UI primitives, CVA variant patterns, accessibility expectations, composition rules.
5. [📏 Development Standards](development-standards.md)
   - TypeScript conventions, state management, forms & Zod validation, API client integration.
6. [💡 Engineering Principles](engineering-principles.md)
   - Operationalizing KISS, DRY, SOLID, composition over inheritance, and consistency.
7. [🔮 Future Development](future-development.md)
   - How to seamlessly introduce new dashboard modules (Podcasts, Media Library, Analytics, Billing) without refactoring the core platform architecture.
8. [🎙️ Podcast Script Module](podcast-integration.md)
   - Full engineering record of the Podcast Script feature: architecture charts, component-by-component wiring, data model, generation/editor/autosave flows, and implementation rationale.

---

## Core Philosophy

Sonara is built on the engineering principles of software platforms like Linear, Vercel, Notion, and Stripe.

- **No Duplication**: Common primitives, schemas, types, and services exist in shared directories.
- **Semantic Token Focus**: Components never hardcode raw hex values or arbitrary utility colors; all styles derive from theme custom properties.
- **Composition First**: Small, reusable primitives combine to form complex interfaces.
- **Predictability & Consistency**: Single solutions for single problems.
