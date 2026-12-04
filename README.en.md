# CABGen Frontend

[Portuguese Version (Versão em Português)](./README.md)

Front-end of the **CABGen** platform, developed with **Next.js** (App Router).
This project is a rewrite of the front-end for the [CABGen](https://cabgen.fiocruz.br/pt) website, focusing on UX, internationalization, accessibility, and code organization.

## Table of Contents

1. [Technologies](#technologies)
2. [Features](#features)
3. [Project Structure](#project-structure)
4. [Installation](#installation)
5. [Configuration](#configuration)
6. [Running the Frontend](#running-the-frontend)
7. [Docker and Podman](#docker-and-podman)
8. [Testing and CI](#testing-and-ci)
9. [Internationalization (i18n)](#internationalization-i18n)
10. [Proxy and Middlewares](#proxy-and-middlewares)
11. [Code Standards](#code-standards)

## Technologies

- [Next.js](https://nextjs.org/) `^16.4` (App Router, Turbopack, standalone output, `proxy.ts`)
- [React](https://react.dev/) `^19.2`
- [TypeScript](https://www.typescriptlang.org/) `^5.7`
- [Tailwind CSS](https://tailwindcss.com/) `^3.4` + [shadcn/ui](https://ui.shadcn.com/) components ([Radix UI](https://www.radix-ui.com/))
- [Redux Toolkit](https://redux-toolkit.js.org/) + [RTK Query](https://redux-toolkit.js.org/rtk-query/overview)
- [Recharts](https://recharts.org/) for visualizations
- [react-hook-form](https://react-hook-form.com/) + [Zod](https://zod.dev/) v4 (`^4.6`)
- [@tanstack/react-table](https://tanstack.com/table) (`^8.21`) + [@tanstack/react-virtual](https://tanstack.com/virtual) (`^3.14`) for virtualized tables
- [Vitest](https://vitest.dev/) `^5.1` (`vmThreads` + `jsdom`) + [Testing Library](https://testing-library.com/) (`@testing-library/react`, `jest-dom`, `user-event`)
- [ESLint 9](https://eslint.org/) (`eslint-config-next ^16.4`) + GitHub Actions CI
- [Docker](https://www.docker.com/) and [Podman](https://podman.io/) (multi-stage `node:24-alpine`, `justfile`, hardening with `read_only`, `tmpfs`, `cap_drop: [ALL]`, and `no-new-privileges`)

## Features

- **Internationalization (PT/EN/ES)** — localized routes (`[lang]`), domain-modularized dictionaries, and automatic language negotiation in the middleware (`Accept-Language`/cookie/URL). Portuguese is the default language and has no URL prefix; `/en` and `/es` do.
- **Authentication** — login, registration, token-based password recovery and reset, e-mail confirmation, and `httpOnly` cookie sessions with **automatic token refresh on `403`** and **forced logout on `401`** (centralized in RTK Query), plus transparent handling of expired `AccessCookie` under `/account/admin/*` via `AdminSessionRefresh`.
- **Route protection** — `/account/*` requires a session (server-side redirect to `/login`); `/account/admin/*` requires the `Admin` role (404 for non-admins).
- **Collaborator area (`/account`)** — overview with statistics and 6 charts of the user's analyses; samples with single upload, **`xlsx` template for bulk table submission**, and a detail modal; analyses with ZIP/FastQC downloads, **batch TSV (up to 50)** with double-click blocking, and structured **Pathogenicity, Resistance and Mobility** cards (Acquired Resistance with class grouping, filters, table view, and clinical carbapenemase/ESBL alerts; polymyxin/other mutations; plasmids; and **VFDB grouped by virulence class** with search, category pills, collapsible panels, and table view); history visualization.
- **Admin dashboard (`/account/admin`)** — management of users, samples, analyses, origins, sequencers, laboratories, sample sources, microorganisms, health services, tickets, and audit; metrics dashboard with 10 charts (status/types/duration/queue/countries/species/genes/monthly/network) and dashboard TSV download.
- **Data tables** — server-side pagination, search and filters, keyboard-accessible client-side sorting (`aria-sort`), row selection with checkboxes, and **virtualization** (via `@tanstack/react-table` + `@tanstack/react-virtual`) to handle thousands of rows.
- **Binary downloads via services** — every download (`xlsx` template, TSVs, ZIP, FastQC) goes through RTK Query endpoints, guaranteeing `Accept-Language` (localized files) and automatic reauthentication.
- **Light/dark mode** — `next-themes` with system preference and persistence, adapted throughout the UI.
- **Polished UI states** — loading (spinners/skeletons), disabled with double-click blocking, translated error toasts, persistent errors, and feedback on every async action.
- **Responsive, accessible, and hardened** — breakpoints from `xs` to `2xl`, mobile drawer navigation, semantic HTML, `Modal` with focus trap and ARIA `dialog`, accessible `DataTable`/`Menu`/`Sidebar`, `prefers-reduced-motion` respected, security headers (`COOP`, `X-Powered-By` disabled), **active dynamic CSP** (`securityHeadersMiddleware`), and an automated test suite.

## Project Structure

```bash
.
├── .github/workflows/
│   └── ci.yml                   # CI pipeline (typecheck, lint, test, build on Node 24)
├── public/                      # Images and logos used in the UI
├── src/
│   ├── app/[lang]/              # App Router routes per language
│   │   ├── account/             # Authenticated area (collaborator + admin)
│   │   ├── about|network|dashboard|contact|faq
│   │   ├── privacy-policy|terms-of-use|maintenance|confirm-email-update
│   │   ├── login|register|forgot-password|reset-password
│   │   └── layout.tsx           # Root layout (Menu + Footer + Providers)
│   ├── components/              # Lowercase components by page/domain
│   │   ├── account/             # Collaborator (overview, samples, analyses, profile, security) + admin/
│   │   ├── auth/                # Login, registration, password recovery/reset
│   │   ├── common/              # Reusable (Modal, DataTable, Pagination, SmartSelect…)
│   │   ├── forms/               # Form primitives and fields
│   │   ├── icons/               # Custom SVG icons
│   │   ├── layout/              # Menu, Footer, Sidebar, WarningBanner, LanguageSelector
│   │   ├── legal/               # Terms of use and privacy policy
│   │   ├── ui/                  # shadcn/ui primitives
│   │   └── home|about|network|dashboard|contact|faq/
│   ├── fonts/                   # Font configuration (next/font)
│   ├── hooks/                   # Custom hooks
│   ├── i18n/                    # Locale config, server/client helpers, and dictionaries
│   │   ├── dictionaries/{pt,en,es}/  # Modular dictionaries (common, account, admin, public, legal)
│   │   ├── getTranslateClient.ts
│   │   ├── getTranslateServer.ts
│   │   └── i18n.config.ts
│   ├── lib/                     # runtimeConfig.ts, serverAuth.ts, csp.ts, apiConfig.ts, urls.ts, utils.ts
│   ├── middlewares/             # Next middleware chain (chain)
│   ├── providers/               # AuthContext, LanguageContext, and StoreProvider
│   ├── redux/                   # Store, baseApi (api/), and domain RTK Query services (services/)
│   ├── styles/                  # Class tokens (tailwind_classes.ts)
│   ├── types/                   # Shared types
│   ├── utils/                   # Helpers (toast, blob download, formatters)
│   └── proxy.ts                 # Proxy/middleware entrypoint (Next.js 16)
├── Dockerfile                   # Multi-stage build (standalone)
├── docker-compose.yaml          # Deployment (Traefik in production + container hardening)
├── eslint.config.mjs            # ESLint 9 flat config
├── justfile                     # Docker and Podman shortcuts
├── next.config.mjs              # Next.js config + security headers
├── vitest.config.mts            # Vitest config (jsdom + vmThreads)
└── vitest.setup.ts              # Global test setup
```

## Installation

### Prerequisites

- [Node.js](https://nodejs.org/) `>= 20` (build/runtime images and CI use Node 24)
- npm

### Steps

```bash
git clone https://github.com/CABGenOrg/cabgen_frontend.git
cd cabgen_frontend
npm ci
```

## Configuration

The API URL (`API_URL` or `NEXT_PUBLIC_API_URL`) and the remaining application settings are read at **runtime** from `.env` (loaded into the container via `env_file`), without baking values into the Docker image. Create a `.env` file in the project root:

```env
# Runtime (read by the Next.js server)
API_URL=                # API URL used by the browser and SSR. E.g.: http://localhost:8080/api (also accepts NEXT_PUBLIC_API_URL)
INTERNAL_API_URL=       # Optional: internal container-to-container URL for SSR calls on the Docker/Podman network (e.g.: http://api:8080/api). Falls back to API_URL
BACKEND_MAINTENANCE=    # "true" enables global maintenance mode (middleware)
BLOCKED_URLS=           # Comma-separated list of blocked URLs (middleware)
MICROREACT_URL=         # URL of the Microreact dashboard used on the Dashboard page
WARNING_KEY=            # Warning message key for the global banner (also accepts NEXT_PUBLIC_WARNING_KEY)
OFFICIAL_URL=           # Official URL displayed in the warning banner (also accepts NEXT_PUBLIC_OFFICIAL_URL)
```

> **Note:** All of these variables are read at **runtime**: changing the API URL only requires restarting the container, with no image rebuild needed.

## Running the Frontend

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (PT, no prefix) or `/en` and `/es` for the other languages.

### Production (manual)

```bash
npm run build
npm start
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build (standalone) |
| `npm start` | Serves the production build |
| `npm run lint` | ESLint 9 (`eslint .` via `eslint.config.mjs`) |
| `npm test` | Runs unit and component test suite (`vitest run`) |
| `npm run test:watch` | Runs tests in watch mode (`vitest --watch`) |
| `npm run test:coverage` | Runs tests with coverage report (`vitest --coverage`) |

## Docker and Podman

### Docker Compose

```bash
docker compose up -d --build
```

- The service exposes port `${PORT:-3000}` through `docker-compose.override.yaml`.
- All `.env` variables (including `API_URL` / `NEXT_PUBLIC_API_URL`) are loaded strictly at runtime via `env_file`.
- In production, `docker-compose.yaml` registers the container in Traefik (`FRONTEND_HOST`) with TLS and the crowdsec middleware.

### Podman and `justfile`

The repository includes a [justfile](./justfile) with shortcuts for Docker and Podman:

```bash
just up-prod-podman     # Start the production container with Podman
just up-dev-podman      # Start with docker-compose.override.yaml on Podman
just status-podman      # List container status
just logs-podman        # Follow container logs
```

> **Container hardening:** `docker-compose.yaml` runs the container with a read-only root filesystem (`read_only: true`), `tmpfs` mounts on `/tmp` and `/app/.next/cache`, `cap_drop: [ALL]`, and `no-new-privileges:true` (compatible with Docker and rootless Podman).

## Testing and CI

- **Local suite:** Configured in `vitest.config.mts` with `jsdom` + `vmThreads` and `@testing-library/react`, covering `src/**/*.{test,spec}.{ts,tsx}` (components, pages, middlewares, providers, Redux/RTK Query store, and utilities).
- **CI pipeline:** Defined in `.github/workflows/ci.yml`, running on pushes and PRs to `main` on **Node 24** across these stages:
  1. `npx tsc --noEmit` (type check)
  2. `npm run lint` (ESLint 9)
  3. `npm run test` (Vitest)
  4. `npm run build` (Next.js standalone build)

## Internationalization (i18n)

- Locales: `pt` (default), `en`, `es`.
- Per-language routes in `src/app/[lang]/`; the middleware resolves the language from URL → `NEXT_LOCALE` cookie → `Accept-Language` header and rewrites prefixless requests to the default language.
- Domain-modularized dictionaries (`common.ts`, `account.ts`, `admin.ts`, `public.ts`, `legal.ts`, `index.ts`) under `src/i18n/dictionaries/{pt,en,es}/`, loaded via `getTranslateServer.ts` (Server Components) and `getTranslateClient.ts` (Client Components).
- RTK Query injects `Accept-Language` into **every** request (binary downloads included), guaranteeing localized labels and files.

## Proxy and Middlewares

Chain executed by `src/proxy.ts` (`src/middlewares/chain.ts`), in this order:

| Middleware | Role |
| --- | --- |
| `securityHeadersMiddleware` | Injects the dynamic `Content-Security-Policy` header generated by `src/lib/csp.ts` |
| `blockedURLsMiddleware` | Blocks URLs listed in `BLOCKED_URLS` (read from envs per request) |
| `authMiddleware` | Requires a session for `/account/*` (server-side redirect to `/login`; the `?expired=1` signal prevents loops) |
| `maintenanceMiddleware` | Enables global maintenance mode when `BACKEND_MAINTENANCE=true` |
| `languageMiddleware` | Resolves/rewrites the language and propagates `x-locale` + `NEXT_LOCALE` cookie (with `Cache-Control: private, no-store`) |

## Code Standards

- **Strict TypeScript** — no `any`; inference where obvious, explicit contracts (types in services/shared).
- **Data layer** — each API domain gets an RTK Query service (`src/redux/services/**`) with request/response types, invalidation tags, and automatic `Accept-Language`. Components consume generated hooks, never manual `fetch` (except `src/lib/serverAuth.ts` for Server Component authentication).
- **UI** — class tokens consolidated in `src/styles/tailwind_classes.ts` (`section_spacing`, `input_class`, etc.); shadcn/ui components in `src/components/ui`; forms with `react-hook-form` + `Zod` (locale-translated `validation.required`).
- **UI states** — every interactive element has `loading`, `disabled` (with double-click blocking on expensive actions), translated `error`, and feedback (toast/`Message`).
- **Before finishing** work: `npx tsc --noEmit`, `npm run lint`, `npm test`, and `npm run build` must pass (routes under `/[lang]` are dynamically rendered `ƒ` with `ƒ Proxy (Middleware)`).
