---
name: astro-plaza-conventions
description: Authoritative guardrails for the BetterBagac Astro 5 + Tailwind CSS v4 + Plaza & Baldosa static portal. Use when creating or editing Astro pages, layouts, components, Content Collections, React islands, shadcn/ui primitives, theme styles, or municipality-specific site files.
---

# Astro + Plaza & Baldosa Conventions

Apply these rules to every change in this repository. They are non-negotiable.

## Stack and Commands

- Astro 5 static output (`output: "static"`), TypeScript strict mode, React 18, pnpm only, Node 20+.
- Run `pnpm test`, `pnpm lint`, and `pnpm build` before finishing. `pnpm lint` must report zero errors and zero warnings.
- Never introduce a server runtime, backend function, database, auth layer, or analytics.

## Astro 5 Content Layer

- Register all collections in `src/content.config.ts`.
- Use Astro 5 loaders from `astro/loaders`: `glob()` or `file()` with Zod schemas from `astro:content`.
- Never create or use the legacy `src/content/config.ts` entrypoint.
- Validate every collection record with Zod. Bilingual fields are `{ en: string; fil?: string }`; missing Filipino copy falls back cleanly to English with a translation-missing indicator, never `undefined`.

## Tailwind CSS v4

- Tailwind CSS v4 is configured through the `@tailwindcss/vite` plugin in `astro.config.mjs`.
- Import Tailwind in CSS with `@import "tailwindcss";`, then declare design tokens in `@theme`.
- Never create or use `tailwind.config.js` or legacy `@tailwind base/components/utilities` directives.
- Bind theme variables to `src/site/theme.css` so swapping `src/site/` re-skins the whole portal.

## Core vs. Site Isolation

- `src/core/` is 100% municipality-agnostic: layouts, 0-KB-JS components, islands, schemas, i18n chrome, and utilities.
- `src/core/` must never contain the string `"Bagac"`, `betterbagac.org`, or Plaza & Baldosa hex literals. Municipality copy, branding, LGU channels, logo assets, motifs, and tokens live only in `src/site/`.
- `src/site/` owns `municipality.config.ts`, `theme.css`, `assets/`, `motifs/`, `slots/`, and `content/`.
- Import aliases: `@/*` → `src/*`, `@core/*` → `src/core/*`, `@site/*` → `src/site/*`.

## Zero-JS Reading Pages and Selective Islands

- Reading pages (homepage content, services, budget, statistics, government, legislative, news, legal, `/data-sources`, `/sitemap`) are `.astro` files that ship 0 KB of JavaScript.
- React 18 and shadcn/ui are strictly confined to focused interactive islands (`SearchModal`, `DPWHTable`, `StatsCharts`, `LiveStatusBar`, `CivicFactPopover`, `ServiceFaqAccordion`) mounted with explicit hydration: `client:load`, `client:visible`, or `client:idle`.
- Never replace an entire page with a React root. Never add shadcn/ui primitives to static reading pages.
- Keep shadcn/ui primitives minimal and local in `src/core/islands/ui/`, bound to CSS variables defined in `src/site/theme.css`.

## Bilingual Contract

- Every route has an English version and a mirrored `/fil/...` version; English is the unprefixed default (`prefixDefaultLocale: false`).
- Supply English and Filipino copy for chrome and content. Never fabricate Filipino translations or unsourced civic facts.
- Internal service URLs are `/service-details/<slug>`; legacy `.html` category URLs permanently redirect (308) to `/services/<category>`.
- `/transparency` permanently redirects to `https://transparency.betterbagac.org/`; never merge that separate host into this repository.

## Plaza & Baldosa Design System

- Ground `#F6F1E7`, stone band `#EAE0CE`, card surface `#FCF9F2`.
- Narra ink `#2B1D14`, muted ink `#5E4B3C`, hairline `#D6C6AC`.
- Baldosa terracotta accent `#9A3D24` (hover `#7A2E1A`), brass `#B08D4F`.
- Verified `#1F5E48`, ongoing/partial `#8A4610`, emergency/error `#B82924`.
- Radii: `3px` containers, `2px` controls and stamps, `50%` circles. Zero resting card shadows. No scroll-hiding reveal animations.
- Typography is self-hosted via `@fontsource`:
  - `Newsreader` (`@fontsource-variable/newsreader`) for headings only; never a second serif.
  - `IBM Plex Sans` (`@fontsource/ibm-plex-sans`) for body and UI; use `tabular-nums` for figures and tables.
  - `IBM Plex Mono` (`@fontsource/ibm-plex-mono`) only for IDs, fiscal years, dates, and provenance stamps.
- Define and consume tokens through `src/site/theme.css`; map them into Tailwind v4 `@theme` and shadcn variables rather than scattering raw hex values.

## Trust Guardrails

- This is an independent volunteer-run portal, not an official LGU website. Project inbox: `volunteer@betterbagac.org`.
- Attribute LGU phone numbers, emails, hours, and addresses to the Municipality, never to the project.
- Source code is MIT; compiled civic content/data is Public Domain (CC0 1.0). Third-party PDFs and marks retain their owners' rights.
- Provide honest states for missing data and failed network requests; never present unverified legacy records as verified or invent figures, fees, steps, or sources.
