# Getting Started Guide

This document covers local setup, environment configuration, available scripts, and development workflows.

---

## Prerequisites

- **Node.js**: v20.0.0 or higher (v24.x recommended)
- **Package Manager**: `npm` (v10+ or v11+)

---

## Environment Setup

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Verify local environment variables in `.env.local`:
   ```env
   NEXT_PUBLIC_APP_NAME="Sonara Dashboard"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   # Backend the /api/* proxy rewrites to (the local ThreadPod server):
   API_PROXY_TARGET="http://localhost:5000"
   ```
   > **Do NOT set `NEXT_PUBLIC_API_URL`.** The dashboard always calls its own
   > same-origin `/api/*`, which Next rewrites to the backend. Setting it makes
   > the browser go cross-origin and silently breaks cookie auth. It works on
   > any port (`localhost:3000` or `:3001`); the backend allows the dashboard
   > origin via `DASHBOARD_URL` (see `Server/.env.example`).

---

## Installation

Install all project dependencies:

```bash
npm install
```

---

## Command Reference

| Command | Action |
| :--- | :--- |
| `npm run dev` | Starts local Next.js development server at `http://localhost:3000` |
| `npm run build` | Compiles production Next.js build |
| `npm run start` | Launches production server |
| `npm run typecheck` | Executes strict TypeScript check (`tsc --noEmit`) |
| `npm run lint` | Runs ESLint validation across the repository |

---

## Development Workflow

1. Start dev server: `npm run dev`
2. Open `http://localhost:3000` in your browser.
3. Observe the Foundation Testbed showcasing UI primitives, theme switcher, and notifications.
4. Run `npm run typecheck` and `npm run lint` prior to submitting any pull requests.
