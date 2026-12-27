# Architecture

Verified against the current working tree on branch `feat/astro-plaza-baldosa`. This document
describes the shipped Phase 1 Astro rewrite: static rendering, content collections, islands,
bilingual routing, provenance, deployment, tests, and boundaries.

## Stack & Runtime Reality

- **Framework:** Astro `^5.0.0` with `output: "static"`; `@astrojs/react ^4.4.2`, React 18,
  `@astrojs/sitemap ^3.7.8`.
- **Language & tooling:** TypeScript `^5.7` (strict), Tailwind CSS v4 via `@tailwindcss/vite`,
  Zod 3 + `js-yaml`, Vitest 4, Biome 2.6, pnpm only, Node 20+.
- **Path aliases (`tsconfig.json`):** `@/*` → `src/*`, `@core/*` → `src/core/*`,
  `@site/*` → `src/site/*`.
- **Selective UI dependencies:** `chart.js` + `react-chartjs-2`, `lucide-react`, Radix
  primitives (`@radix-ui/react-accordion`, `@radix-ui/react-dialog`,
  `@radix-ui/react-popover`, `@radix-ui/react-tabs`), `clsx`, `tailwind-merge`. Local shadcn
  primitives live in `src/core/islands/ui/`; `components.json` points aliases at `@core/*`.
- **Self-hosted fonts:** `@fontsource-variable/inter` and `@fontsource/ibm-plex-mono`,
  imported in `src/styles/global.css`.
- **Runtime constraints:** no server runtime, no backend functions, no database, no auth, no
  analytics or tracking. Billing is external (Filipizen links open in a new tab).
- **Commands:** `pnpm dev` (Astro dev server, `http://localhost:4321`), `pnpm build`
  (`astro check && astro build`), `pnpm preview`, `pnpm test` (`vitest run`), `pnpm lint`
  (`biome check`), `pnpm fix` (`biome check --write`).
- **Baseline:** Biome reports 0 errors / 0 warnings; Vitest passes 11 files / 104 tests
  including the post-build `dist/` audit.

## Modular Municipality Template Boundary

Strict one-way boundary enforced by `tests/core/modularity-isolation.test.ts`:

```text
src/
├── core/                       # 100% municipality-agnostic civic engine
│   ├── components/             # 0-KB-JS .astro components (Header, Footer, CivicFact,
│   │                           #   TenDoorsGrid, HistoryTimeline, LegislativeList,
│   │                           #   DataSourcesTable, ServiceCard, WikiActionBar, HotlineBar)
│   ├── i18n/                   # Generic EN/FIL chrome dictionary + route helpers
│   ├── islands/                # Hydrated React islands + minimal ui/ primitives
│   ├── layouts/                # BaseLayout.astro, PageShell.astro
│   ├── lib/                    # github.ts, search.ts, services.ts, provenance.ts, civic-fact.ts, cn.ts
│   ├── pages/                  # Shared page templates consumed by thin route wrappers
│   └── schemas/                # Zod schemas for provenance, municipality, collections
├── site/                       # ← municipality pack: swap this to re-skin/re-purpose
│   ├── municipality.config.ts  # Identity, LGU channels, links, repo, license, chartPalette, geo
│   ├── theme.css               # Semantic CSS variables mapped to Tailwind v4 + shadcn tokens
│   ├── assets/                 # Logos, favicon, Open Graph banner
│   ├── motifs/                 # HeaderCornice, SearchFrame, MotifDivider, OriginCard
│   ├── slots/                  # Optional React island slots (default null for Bagac)
│   └── content/                # Astro Content Collections (single source of truth)
├── pages/                      # Thin Astro route wrappers → src/core/pages/*
│   └── fil/                    # Mirrored /fil/... wrappers
├── content.config.ts           # Astro 5 Content Layer registration
└── styles/global.css           # Tailwind v4 import, fonts, theme binding, base layer
```

- `src/core/` must never contain `"Bagac"`, `betterbagac.org`, or Plaza & Baldosa hex
  literals. All municipality copy, tokens, motifs, assets, and content live in `src/site/`.
- `src/site/` owns `municipality.config.ts`, `theme.css`, `assets/`, `motifs/`, `slots/`, and
  `content/`. Replacing `src/site/` (and its content) is the supported customisation path.
- `src/site/municipality.config.ts` is validated with `MunicipalityConfigSchema` at build time;
  it carries identity, LGU contact channels (attributed to the Municipality), links,
  `repo: { owner: "betterbagac", name: "betterbagac", branch: "main" }`,
  `license: { code: "MIT", content: "CC0 1.0" }`, `author: "BetterBagac Volunteers"`,
  `project.volunteerEmail: "volunteer@betterbagac.org"`, geo + map bbox, hotlines, and
  `chartPalette`.
- **Slots:** `PageShell.astro` accepts named Astro slots (`hero`, `sidebar`, `motif-divider`,
  `header-cornice`, `before-content`, `after-content`) and falls back to optional
  `src/site/slots/index.ts` React components (`HeroCounterSlot`, `SidebarSlot`, both `null` for
  Bagac) or clean neutral markup. Static motifs are imported from `src/site/motifs/index.ts`.

## Astro 5 Content Layer (9 Collections)

`src/content.config.ts` registers all collections with Astro 5 loaders (`glob()` from
`astro/loaders`) and Zod schemas from `src/core/schemas/`. A directory without record files
uses a silent empty loader so empty placeholders never emit build warnings. Never create the
legacy `src/content/config.ts`.

| Collection | Path | Records | Schema / notes |
| --- | --- | --- | --- |
| `categories` | `src/site/content/categories/*.yaml` | 10 | Canonical categories: `certificates`, `business`, `tax-payments`, `social-services`, `health`, `agriculture`, `infrastructure`, `education`, `public-safety`, `environment`; bilingual names/descriptions. |
| `services` | `src/site/content/services/*.yaml` | 80 | One file per service. 19 full authored guides (`isPartial: false`) + 61 partial (`isPartial: true`), including 5 Filipizen `externalUrl` entries. 75 internal routes; 0 `.html` URLs; retired orphan slugs merged into canonical records. |
| `finance` | `src/site/content/finance/fy2024.yaml` | 1 | FY 2024 BLGF Statement of Receipts and Expenditures (Final), primary-official, retrieved `2026-11-09`; shared by `/budget` and `/statistics`. |
| `dpwh` | `src/site/content/dpwh/projects.json` | 1 dataset / 118 rows | 118 DPWH contract rows (`92 completed / 5 ongoing / 21 for procurement`). |
| `statistics` | `src/site/content/statistics/bagac.yaml` | 1 | Population, 14 barangays, poverty estimates, economy, CMCI 2016–2024 pillar scores. |
| `legislative` | `src/site/content/legislative/*.yaml` | 2 | Verified ordinances as of `2026-10-25`, with source URLs and provenance. |
| `news` | `src/site/content/news/*.yaml` | 5 | Summary-only items from the legacy portal; `/news/[slug]` pages are generated only when `body` exists. |
| `government` | `src/site/content/government/bagac.yaml` | 1 | Officials, offices, and 14 barangays. |
| `history` | `src/site/content/history/bagac.yaml` | 1 | 7 timeline entries plus bilingual `originCard` (*Lumbak + Tagak* / *Bakaw*) with `folklore-historical` provenance. |

Every `provenance` object validates against `ProvenanceSchema`: `sourceName`, optional
`sourceUrl` (HTTP(S), no `.html`), `sourceTier` one of `primary-official`, `official-social`,
`news-civic`, `folklore-historical`, `unverified-legacy`, optional `excerpt`, and `retrievedAt`
(ISO `YYYY-MM-DD`, required for every tier except `unverified-legacy`). Bilingual fields are
`{ en: string; fil?: string }` or a single string; missing Filipino copy falls back to English
with an explicit `isTranslationMissing` / translation-missing indicator — never `undefined`.

## Rendering Model & Route Map

All routes are statically pre-rendered. `src/pages/` and `src/pages/fil/` files are thin
wrappers that call `getStaticPaths()` where needed and delegate to shared templates in
`src/core/pages/`. The build emits 204 HTML pages: 102 English (including `404.html`) and 102
`/fil/` counterparts (including `/fil/404/`).

| Route (EN) | `/fil/` mirror | Template / notes |
| --- | --- | --- |
| `/` | `/fil` | `HomePage.astro`: Capiz `SearchFrame` hero + `SearchModal`, verified Civic Ledger (`<CivicFact>`), `LiveStatusBar`, Ten Doors grid, latest news, `MotifDivider`, `HistoryTimeline` + `OriginCard`, OpenStreetMap iframe. |
| `/services` | `/fil/services` | `ServicesIndexPage.astro`: 10-category directory, search, every service card linked. |
| `/services/[category]` | `/fil/services/[category]` | `ServiceCategoryPage.astro`: 10 canonical categories only; internal `/service-details/<slug>` links and external Filipizen `target="_blank" rel="noopener noreferrer"` links. |
| `/service-details/[slug]` | `/fil/service-details/[slug]` | `ServiceDetailPage.astro`: 75 internal services; full guide (steps, requirements, FAQs, quick stats) or honest partial notice; `WikiActionBar` links exact content file. External Filipizen records never generate internal pages. |
| `/budget` | `/fil/budget` | `BudgetPage.astro`: FY 2024 SRE metrics wrapped in `<CivicFact>`, clarification separating 118 DPWH contract rows from FY 2027 record-host appropriations, `DPWHTable` island. |
| `/statistics` | `/fil/statistics` | `StatisticsPage.astro`: FY 2024 finance summary, population/barangays/poverty/CMCI from `statistics` collection, `StatsCharts` island. |
| `/government` | `/fil/government` | `GovernmentPage.astro`: officials, offices (cross-linked to services), 14 barangays; static 0-JS page. |
| `/legislative` | `/fil/legislative` | `LegislativePage.astro`: verified ordinances + honest empty-state resolutions. |
| `/legislative/ordinance-framework` | `/fil/legislative/ordinance-framework` | `OrdinanceFrameworkPage.astro`. |
| `/legislative/resolution-framework` | `/fil/legislative/resolution-framework` | `ResolutionFrameworkPage.astro`. |
| `/news` | `/fil/news` | `NewsListPage.astro`: self-contained summary cards; no dead "Read More". |
| `/news/[slug]` | `/fil/news/[slug]` | `NewsDetailPage.astro`: generated only for records with a `body`; currently none of the 5 summary-only items emit a detail route. |
| `/faq` | `/fil/faq` | `FaqPage.astro`: `ServiceFaqAccordion` island. |
| `/contact` | `/fil/contact` | `ContactPage.astro`: Municipality channels attributed to the LGU vs. `volunteer@betterbagac.org`. |
| `/data-sources` | `/fil/data-sources` | `DataSourcesPage.astro`: auto-generated provenance ledger from all collections, 4-stage methodology, GitHub history links; static 0-JS page. |
| `/accessibility` | `/fil/accessibility` | `AccessibilityPage.astro`: honest *working toward WCAG 2.1 Level AA* framing, English body + Filipino notice. |
| `/privacy` | `/fil/privacy` | `PrivacyPage.astro`: zero analytics/tracking statement; English body + Filipino notice. |
| `/terms` | `/fil/terms` | `TermsPage.astro`: MIT code / CC0 1.0 civic content / third-party rights; English body + Filipino notice. |
| `/sitemap` | `/fil/sitemap` | `SitemapPage.astro`: human-readable route + category directory linking only real routes. |
| `/404` | `/fil/404` | `src/pages/404.astro` and `src/pages/fil/404.astro` → `NotFoundPage.astro`. |

- **SEO artifacts:** `@astrojs/sitemap` produces `dist/sitemap-index.xml` and
  `dist/sitemap-0.xml`; `public/robots.txt` points to
  `https://betterbagac.org/sitemap-index.xml`.
- **Redirects (`vercel.json` + mirrored `public/_redirects`):**
  - `/transparency` → `https://transparency.betterbagac.org/` (`308`)
  - `/sitemap-page` → `/sitemap` (`308`)
  - `/services/<category>.html` → `/services/<category>` (`308`) for all 10 categories.
- **No dead routes:** the legacy `/news/[id]`, `/government/officials`, `/services/online`,
  `/services/government`, and orphan service slug issues are resolved. `404.html` links to the
  existing `/fil/404` route.

## Styling & Tailwind v4

- Tailwind v4 is wired through the `@tailwindcss/vite` plugin in `astro.config.mjs`. There is
  no `tailwind.config.js` and no legacy `@tailwind` directives.
- `src/styles/global.css` imports `tailwindcss`, self-hosted font CSS, and `../site/theme.css`,
  then maps semantic variables into Tailwind v4 via `@theme inline` (colors, shadcn tokens,
  fonts, radii) and adds a minimal base layer (`html`/`body` background/ink/body font headings
  use `--font-display`, code uses `--font-mono`, focus-visible 2px accent outline).
- `src/site/theme.css` defines every Plaza & Baldosa token (`--bg-ground: #F6F1E7`,
  `--bg-band: #EAE0CE`, `--bg-surface: #FCF9F2`, `--ink: #2B1D14`, `--ink-muted: #5E4B3C`,
  `--border: #D6C6AC`, `--accent: #9A3D24`, `--accent-hover: #7A2E1A`,
  `--accent-brass: #B08D4F`, `--status-ok: #1F5E48`, `--status-warn: #8A4610`,
  `--status-alert: #B82924`, radii `3px`/`2px`/`2px`, fonts) plus shadcn bindings
  (`--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`,
  `--muted`, `--destructive`, `--input`, `--ring`).
- Components use Tailwind utilities referencing tokens, including arbitrary values like
  `rounded-[var(--radius-control)]` and `bg-surface`. `src/core/` never hardcodes Bagac hex.

## Islands & Hydration Model

React 18 + shadcn-style primitives are strictly confined to focused islands mounted with
explicit directives:

| Island | Hydration | Where mounted |
| --- | --- | --- |
| `SearchModal` | `client:load` | Homepage hero, `/services`, `/services/[category]` |
| `LiveStatusBar` | `client:load` | Homepage |
| `DPWHTable` | `client:visible` | `/budget` |
| `StatsCharts` | `client:visible` | `/statistics` |
| `ServiceFaqAccordion` | `client:visible` | `/faq`, full service detail pages |
| `CivicFactPopover` | `client:idle` | Mounted once per `PageShell` (disabled on reading-only legal/404/sitemap/accessibility pages) |

- `CivicFactPopover.tsx` delegates events on `[data-civic-fact]` triggers across the page,
  opening one shared popover with keyboard (focus/Enter/Space), hover, tap, Escape, and
  outside-click behavior; rapid focus changes replace state immediately with no stale URLs.
- `DPWHTable.tsx` adds category tabs, text filtering, tabular peso formatting, per-row
  provenance triggers, and "Load more" pagination.
- `StatsCharts.tsx` registers only needed Chart.js controllers and renders bar/line charts from
  `statistics` collection data and `siteConfig.chartPalette`.
- `LiveStatusBar.tsx` fetches Open-Meteo (`temperature_2m`, `relative_humidity_2m`,
  `wind_speed_10m`, `weather_code`) and Frankfurter (`latest?base=USD&symbols=PHP`) with
  `AbortController` + 10s timeout. States are `loading`, `live` (with observed/published
  timestamps), and `error` (`Unavailable` + working `Retry`). No static fallback values are
  ever rendered as live readings.
- `ServiceFaqAccordion.tsx` uses accessible button triggers with keyboard Enter/Space support.
- Static reading pages (`/terms`, `/privacy`, `/accessibility`, `/sitemap`, `/404`) render zero
  `<astro-island>` tags and zero chart/table bundles; `/government` and `/data-sources` carry
  only the shared idle provenance popover and no heavy chart/table chunks. Enforced by
  `tests/build/dist-audit.test.ts`.

## Bilingual Routing & Search

- **Static routes:** English is unprefixed (`/`), Filipino is mirrored under `/fil` (`/fil`,
  `/fil/services`, `/fil/service-details/<slug>`, etc.). `astro.config.mjs` sets
  `i18n.defaultLocale: "en"`, `locales: ["en", "fil"]`,
  `routing.prefixDefaultLocale: false`.
- **`BaseLayout.astro`** sets localized `<html lang>`, `<title>`, description, canonical,
  `hreflang="en"`, `hreflang="fil"`, `hreflang="x-default"`, Open Graph/Twitter metadata,
  `author: BetterBagac Volunteers`, and a tiny inline head script that handles legacy
  `?lang=fil` / `?lang=en` links: it stores the preference in `localStorage` under
  `portal-lang` and redirects to the matching static route (e.g.
  `/service-details/<slug>?lang=fil` → `/fil/service-details/<slug>`).
- **`src/core/i18n/routes.ts`** provides `localizePath`, `stripLocalePrefix`,
  `getAlternatePaths`, and `resolveLegacyLangRedirect`.
- **Language toggle:** `Header.astro` renders static `<a href>` links for `EN` and `FIL` on
  both desktop and mobile, so switching works with JavaScript disabled.
- **Chrome dictionary:** `src/core/i18n/chrome.ts` holds generic EN/FIL strings with
  `{param}` interpolation (`tChrome`), including provenance tiers, live states, and legal/partial
  notices. No municipality literals.
- **Content localization:** `resolveLocalizedText` / `resolveLocalizedService` in
  `src/core/lib/services.ts` return Filipino when present and fall back to English otherwise,
  setting `isTranslationMissing` for a visible translation-missing hint. Legal page bodies
  (`/terms`, `/privacy`) and `/accessibility` keep English body text with a clear Filipino
  notice while remaining mirrored at `/fil/...`.
- **Dual-language search:** `src/core/lib/search.ts` builds a build-time search index
  (`buildSearchIndex`) containing both EN and FIL titles, descriptions, offices, category
  names, and keywords, with accent-folded token matching (`searchServices`). Filipino queries
  (e.g. `"sertipiko"`, `"amilyar"`) match in `SearchModal`, and external Filipizen entries
  render with `target="_blank" rel="noopener noreferrer"`.

## Provenance, `<CivicFact>` & GitHub Contribution Flow

- `ProvenanceSchema` (Zod) enforces source metadata; `CivicFactPayload` (`src/core/lib/civic-fact.ts`)
  extends it with `filePath`, `recordId`, `label`, `value`, and optional `stampLabel`.
- `CivicFact.astro` renders a static inline `<button data-civic-fact='<JSON>'>` stamp with a
  status dot and mono label (`BLGF · 2026-11-09` or `Source pending verification`). It ships no
  JavaScript by itself.
- `CivicFactPopover.tsx` (one shared island) parses the payload and renders tier badge,
  publisher, retrieval date, "Verify original source" link, copy citation, "Report issue" URL,
  "Edit source file" URL, "View history" URL, and a `mailto:volunteer@betterbagac.org`
  fallback for users without GitHub accounts.
- `src/core/lib/github.ts` builds deterministic GitHub URLs from `siteConfig.repo` and the
  exact record path: `/edit/<branch>/<path>`, `/commits/<branch>/<path>`, and
  `/issues/new?template=<template>&record=&page=&current=&proposed=&source=`.
- `.github/ISSUE_TEMPLATE/` ships three GitHub Issue Forms matching those query parameters:
  `data-correction.yml`, `missing-service-info.yml`, and `filipino-translation.yml`.
- `WikiActionBar.astro` puts the page-level `Read · Edit this page · View history · Report
  issue` strip at the top of content pages, linking to the exact source file.
- **`/data-sources`:** `src/core/lib/provenance.ts` (`buildProvenanceDatasets`,
  `buildProvenanceSummary`) aggregates record counts, verified vs. `unverified-legacy` counts,
  partial counts, per-tier totals, and latest retrieval dates across all 9 collections.
  `DataSourcesPage.astro` and `DataSourcesTable.astro` render the read-only ledger, the
  Discover → Stage → Human Check → Publish methodology, and GitHub history links. Tested by
  `tests/pages/provenance-ledger.test.ts`.

## Testing & Verification Gates

- **Vitest suites (`tests/`):** 11 files / 99 tests:
  - `tests/schemas/provenance-and-collections.test.ts` — Zod schemas, provenance rules, Bagac
    config/license contract.
  - `tests/config/redirects.test.ts` — `vercel.json` + `public/_redirects` 308 parity.
  - `tests/content/integrity.test.ts` — 10 categories, 80 services, 5 Filipizen URLs, retired
    orphan slugs, finance/DPWH/legislative/statistics/history data checks.
  - `tests/core/i18n-github-search.test.ts` — routes, `?lang=fil` bridge, GitHub URL builders,
    dual-language search.
  - `tests/core/modularity-isolation.test.ts` — `src/core/` isolation, motif exports, slot
    registry defaults.
  - `tests/pages/services-fallback.test.ts` — EN fallback indicator and internal-only route
    filtering.
  - `tests/pages/provenance-ledger.test.ts` — `/data-sources` aggregation.
  - `tests/islands/*.test.tsx` — `CivicFactPopover`, `LiveStatusBar`, `SearchModal`, `DPWHTable`,
    `ServiceFaqAccordion` behavior and accessibility.
  - `tests/build/dist-audit.test.ts` — post-build audit of `dist/` (skips with a clear message
    if `dist/` is missing): every internal `<a href="/...">` resolves (excluding external URLs,
    `mailto:`, `tel:`, `#`, and `/transparency`), every EN route has a `/fil/` counterpart with
    `<html lang="fil">` and `hreflang="en"`, sitemap/robots/_redirects exist and are non-empty,
    static reading pages have zero islands and no heavy chart/table references, `/government`
    and `/data-sources` have no StatsCharts/DPWHTable/chart.js, and zero `"Ramon Logan Jr."` or
    `"Google Analytics"` strings appear anywhere in generated HTML.
- **Quality gates:** `pnpm build` runs `astro check` then `astro build`; `pnpm test` runs
  Vitest; `pnpm lint` runs Biome (0 errors / 0 warnings baseline). Run all three before
  finishing.

## Architectural Boundaries & Phase 2

- **Two hosts, two products:** `betterbagac.org` (this repo, resident portal) and
  `transparency.betterbagac.org` (separate config-only fork of `bettergovph/transparency-portal`
  carrying the FY2027 budget record). `/transparency` permanently redirects to the separate
  host; never merge or port that code here.
- **Dormant upstream:** `BetterSolano/bettersolano` (`react-typescript`) is dormant since
  2026-01-30; this repository is maintained as its own product.
- **License boundary:** source code MIT; compiled civic content/data CC0 1.0; third-party
  agency PDFs and marks retain owners' rights.
- **Phase 2 — dev-only `/_review` staging workbench (implemented):** mounted by the dev-only
  Astro integration `reviewWorkbenchIntegration` (`src/core/review/integration.ts`, wired in
  `astro.config.mjs`). In `astro:config:setup`, it returns immediately unless `command === "dev"`,
  guaranteeing zero `/_review` routes, bundles, or assets ever reach production `dist/` (enforced
  by `tests/build/dist-audit.test.ts`).
  - **Envelope format (`src/site/content/_staging/*.{yaml,yml,json}`):** validated by
    `StagedCandidateEnvelopeSchema` (`src/core/review/staging-schema.ts`) with `target` (safe
    relative path under one of the 9 collections), `payload` (object validated against the target
    collection's Zod schema via `COLLECTION_SCHEMAS`), `provenance` (on the envelope or fallback
    from `payload.provenance`), and optional `notes`, `stagedBy`, and `stagedAt`.
  - **Loopback guard & local API (`src/core/review/api-middleware.ts`):** Vite dev middleware
    guards `/_review` and `/_review/api/*` to loopback socket addresses (`127.0.0.1`, `::1`,
    `::ffff:127.0.0.1`) plus loopback `Host` and `Origin` headers unless `REVIEW_ALLOW_LAN=1` is
    set. Exposes `GET /_review/api/candidates`, `POST /_review/api/validate`,
    `POST /_review/api/approve` (atomic temp-file write + rename into `src/site/content/` and
    removal of the staged file), and `POST /_review/api/reject` (deletes staged file only), with
    symlink and path-traversal rejection in `src/core/review/fs-ops.ts`.
  - **UI (`src/core/review/ReviewPage.astro` + `ReviewWorkbench.tsx`):** municipality-agnostic
    workbench using semantic theme tokens, Radix `Tabs`/`Dialog`, live debounced schema validation,
    side-by-side/unified LCS diff (`src/core/review/diff.ts`), and malformed-envelope handling.
- **Backlog:** incrementally verify `unverified-legacy` records with primary sources and fill
  missing Filipino copy through human-reviewed contributions.
