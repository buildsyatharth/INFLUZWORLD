# AI Rules: InfluzWorld MVP

## Tech Stack
* **Framework:** Next.js 16 (App Router in `src/app/` with Turbopack).
* **UI Library:** React 19 (`react` & `react-dom` 19.x) with TypeScript.
* **Styling:** Tailwind CSS v4 (`@tailwindcss/turbopack`, `tailwindcss 4.x`) configured via `@import "tailwindcss";` in `src/app/globals.css`.
* **Typography & Fonts:** `next/font/google` using Geist and Geist Mono variables (`--font-geist-sans`, `--font-geist-mono`).
* **Icons:** Inline accessible SVG components (`src/components/header/icons.tsx`, `src/components/shared/social-icons.tsx`) with explicit `viewBox`, `stroke`, and `aria-hidden` attributes.
* **Schema Validation & Types:** Zod schemas (`src/types/*.ts`, `src/lib/schemas.ts`) providing strict runtime validation and inferred TypeScript types.
* **Data & Persistence Layer:** Typed file-backed JSON repository (`src/lib/repo/JsonRepo.ts`, `src/data/demo/`, `src/lib/data.ts`) with Next.js Route Handlers (`src/app/api/**/route.ts`).
* **Client State & Services:** React Context (`src/context/AuthContext.tsx`, `src/context/ThemeContext.tsx`) and typed fetch wrappers (`src/services/apiClient.ts`, `src/lib/http.ts`).
* **Testing & QA:** Playwright (`playwright`) for E2E and smoke testing, alongside custom verification scripts in `scripts/`.
* **Linting & Tooling:** ESLint with `eslint-config-next`, run via TSX / Node.

---

## Library & Tool Usage Rules

### 1. Framework & Routing: Next.js App Router
* **Directory:** Place all pages, layouts, and API endpoints inside `src/app/`.
* **Server vs. Client Components:** Default to Server Components for data fetching and static markup. Add `"use client"` only at leaf boundaries that require React hooks, event listeners, or browser APIs.
* **API Endpoints:** Build REST routes inside `src/app/api/<resource>/route.ts` using Next.js `NextRequest` and `NextResponse`.

### 2. Styling: Tailwind CSS v4
* **Utility-First:** Use Tailwind CSS utility classes directly on JSX elements for layout, spacing, and styling.
* **Themes & Design Tokens:** Use Tailwind theme variables defined in `src/app/globals.css` (`@theme inline`).
* **Component-Specific CSS:** Keep global stylesheets minimal. If specialized keyframe animations or layout themes are needed, isolate them (e.g., `src/components/home/theme.css`).

### 3. Icons & Media: Inline SVGs Only
* **Icon Source:** Use inline SVGs structured in `src/components/header/icons.tsx` or `src/components/shared/social-icons.tsx`.
* **No Remote / Hotlinked Assets:** Do not hotlink icons or images from third-party CDNs. Keep SVGs lightweight, self-contained, and accessible with `aria-hidden="true"` or descriptive `<title>` tags.

### 4. Data Validation: Zod
* **Data Boundaries:** Validate all incoming API request payloads, query params, and raw JSON seed files using Zod schemas.
* **Type Derivation:** Export TypeScript types inferred directly from Zod schemas (`export type Creator = z.infer<typeof CreatorSchema>;`) in `src/types/`.

### 5. State Management & API Client
* **Global Auth & Theme:** Use `AuthContext` and `ThemeContext` provided through `src/app/providers.tsx`.
* **Client Fetching:** Call backend endpoints via the centralized `api<T>` helper in `src/services/apiClient.ts` or `src/lib/http.ts` rather than raw untyped `fetch`.
* **Unbranded UI Primitives:** Place pure UI primitives in `src/components/ui/` and `src/components/shared/` without hardcoded business copy.

### 6. Testing & Quality Assurance
* **End-to-End Tests:** Use Playwright for browser flows and automated smoke checks.
* **Scripts:** Place seed, data validation, and maintenance tasks inside `scripts/` using `tsx` or Node scripts.

### 7. Auth & Sessions
* **Session Layer:** `src/lib/auth.ts` owns the HMAC-SHA256 signed `session` cookie (httpOnly, SameSite=Lax, 7d, Secure in production) built on `SESSION_SECRET`; `src/lib/session.ts` exposes the cached server-side reader (`getSessionUser`).
* **Guards:** `src/proxy.ts` redirects unauthenticated `/dashboard/*` traffic to `/auth?tab=login`; `src/app/dashboard/layout.tsx` re-verifies the session server-side before rendering.
* **Credentials:** Passwords are bcrypt hashes (`bcryptjs`). The one-click demo accounts live in `src/data/demo/demo-accounts.json` (password `password123`) and are merged into the repos in `src/lib/repo/index.ts`.
* **Demo Persistence:** `JsonRepo` writes are an in-memory overlay — registered users and new assignments are lost when the dev server restarts.
* **Roles:** Role is fixed at sign-up (`src/lib/roles.ts` maps `editor` → Freelancer, `admin` → both tabs); the dashboard tabs are derived from that single helper.
