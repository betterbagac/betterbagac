# BetterBagac.org — Astro Rewrite, Modular LGU Template & Plaza & Baldosa Design Spec

- **Date:** 2026-12-27
- **Status:** Ready for owner approval (builder check completed)
- **Target Branch Strategy:** Clean rewrite on a dedicated feature branch; keep current Next.js 14 `main` branch live on Vercel until route, data, and visual parity are verified.

---

## 1. Intent & Why

BetterBagac (`betterbagac.org`) is an independent, volunteer-run civic portal for the Municipality of Bagac, Bataan. It compiles municipal services, budgets, statistics, DPWH contracts, and legislative records into a resident-first reading room in English and Filipino.

The current Next.js 14 codebase has accumulated structural friction that slows both residents and volunteer maintainers:

1. **Client-heavy delivery for static content:** 23 of 29 route files under `src/app/` are `"use client"`, shipping 124–197 KB of JavaScript per page for mostly static civic text.
2. **English-only SSR and hydration flash:** `LanguageContext` switches to Filipino after client mount, leaving metadata, SSR HTML, and service search English-only.
3. **Three diverging service catalogs:** `src/data/services.json`, `src/data/categoriesContent.ts`, and `src/data/serviceDetailsContent.ts` drift in fees, times, slugs, and links (leaving 3 orphaned authored slugs, 31/60 unclickable category cards, and 4 shipped 404 routes).
4. **Hard-to-rebrand CSS monolith:** A 9,046-line `style.css` still hardcodes legacy `#0032a0` colors beneath `theme.local.css`, making both Bagac's own heritage redesign and reuse for another municipality brittle.
5. **High friction for civic trust & contributions:** Residents cannot inspect per-fact data provenance inline or easily report/edit inaccurate municipal data, and volunteers lack a structured staging-to-approval review queue for newly gathered LGU information.

This rewrite solves all five together by moving to **Astro (static output + React/shadcn islands)** with a **strict `src/core/` + `src/site/` modular template boundary**, introducing Bagac's **Plaza & Baldosa** Las Casas heritage design system, and adding **Wikipedia-style inline provenance & GitHub-native contribution** backed by a **local dev-only review workbench** and **public read-only provenance page**.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Ship ~0 KB JavaScript on static reading pages while hydrating only genuine interactive islands (search, DPWH filter table, charts, live weather/currency strip, shared provenance popover).
- Guarantee a single, build-time-validated source of truth for all civic data via Zod-typed Astro Content Collections — eliminating catalog drift, orphaned slugs, and dead internal links.
- Deliver true static bilingual pages (`/` for English, `/fil/...` for Filipino) with localized `<html lang>`, `<title>`, Open Graph tags, and dual-language search.
- Separate the reusable civic engine (`src/core/`) from the swappable municipality pack (`src/site/`) so changing one folder transforms the site for another municipality (palette, fonts, cultural motifs, island slots, and content).
- Give Bagac an unmistakable, calm **Plaza & Baldosa** identity rooted in Las Casas Filipinas de Acuzar and Bagac's *Lumbak + Tagak* origin folklore.
- Make every published fact traceable inline (`<CivicFact>`) with one-hover/tap Wikipedia-style actions (**Read · Edit · View history · Report issue**) powered by GitHub, plus a public read-only `/data-sources` page and a local dev-only `/_review` staging workbench.
- Maintain 100% static deployment on **Vercel** at ₱0 operational cost.

### Non-Goals
- Merging or absorbing `transparency.betterbagac.org` (remains a separate config-only fork of `bettergovph/transparency-portal`).
- Building user accounts, databases, payment processing, or server-side form submission endpoints (Filipizen stays external in a new tab; resident contributions flow through GitHub + email fallback).
- Fabricating missing steps, fees, office hours, counts, or Filipino translations for the 34 partial services or 29 untranslated catalog titles during the rewrite.
- Supporting multi-tenant runtime switching (swapping `src/site/` is a build-time template/fork operation, not a multi-LGU SaaS app).

### Anti-Goals (What Would Make This a Failure Even If It Works Technically)
- Looking like a luxury resort brochure or implying affiliation with Las Casas Filipinas de Acuzar or the official Municipality of Bagac LGU.
- Wrapping static reading pages in React/shadcn components and re-introducing Next.js-scale JavaScript bundles.
- Allowing scraped or AI-gathered data to land directly in production content without human review.
- Silently displaying hardcoded weather (`29°C`) or currency (`₱64`) fallbacks as live readings.
- Shipping unverified conformance claims, contradicted license text, or dead navigation links.

---

## 3. Constraints & Non-Negotiable Contracts

- **Hosting & Output:** Pure static Astro build (`output: 'static'`) deployed on **Vercel**. Routing parity via `vercel.json` (permanent `308` redirect `/transparency` → `https://transparency.betterbagac.org/`, plus permanent redirects or rewrites for the 10 legacy `/services/<category>.html` paths).
- **Package manager & runtime:** `pnpm` only, Node 20+, TypeScript strict mode, Biome for linting & formatting (zero errors/warnings in the new Astro rewrite).
- **Licensing (owner decision):**
  - **Source code:** MIT License.
  - **Civic content & data:** Public Domain (CC0 1.0 Universal / No Rights Reserved), aligned with BetterGov civic-commons principles (and noting in `/terms` that third-party agency PDFs or external marks retain their original owners' rights). Reflected consistently across `/terms`, `/fil/terms`, `Footer`, `municipality.config.ts`, and `PRODUCT.md`.
- **Trust & legal guardrails resolved in this rewrite (owner decisions):**
  - **Privacy (`/privacy`):** Remove the false Google Analytics section (no analytics runs).
  - **Accessibility (`/accessibility`):** Frame honestly as *working toward WCAG 2.1 Level AA* (no unverified "Conformant" badge); fix interactive accessibility bugs (accessible FAQ accordion, keyboard-navigable search modal and provenance popovers).
  - **Author metadata:** Pull from `municipality.config.ts` (`"BetterBagac Volunteers"`), replacing upstream `"Ramon Logan Jr."`.
- **Independent voice:** Never imply official LGU status. Attribute all LGU phone numbers, addresses, emails, and office hours to the Municipality; project inbox is `volunteer@betterbagac.org`.
- **Strict accuracy:** Every published figure, fee, office detail, ordinance, or project record carries a `sourceName`, `sourceUrl`, `sourceTier`, and `retrievedAt` date. Missing facts remain absent or marked partial.

---

## 4. Approaches Considered

| Approach | Description | Trade-offs | Decision |
| --- | --- | --- | --- |
| **1. Clean Astro + Plaza & Baldosa rewrite on a feature branch** | Build Astro 5 static site + selective React/shadcn islands + `src/core/` & `src/site/` modular boundary + unified Content Collections + Plaza & Baldosa on a new branch while Next.js `main` stays live on Vercel. | Larger upfront milestone requiring full route/URL parity verification before cutover; cleanest break from the 9,046-line CSS monolith and 3-catalog drift. | **Chosen by owner** |
| **2. Lock docs/specs first, rebuild later** | Update repo docs and defer Astro scaffolding. | Zero short-term risk, but leaves 124–197 KB JS pages, English-only SSR, 4 dead links, and legacy CSS drift live indefinitely. | Rejected |
| **3. TanStack Start migration** | Previously noted target in `PROJECT.md`. | Built for full-stack stateful web apps; ships full client router/hydration runtime to static reading pages and lacks Astro Content Collections & zero-JS pages. | Rejected (superseded by Astro) |
| **4. Incremental dual-framework migration** | Run Next.js and Astro side by side in one repo. | Adds routing/build glue complexity for a static site with only ~18 route templates. | Rejected |

---

## 5. System Architecture (Decided)

### 5.1 Tech Stack
- **Framework:** Astro 5 (`output: 'static'`), TypeScript (strict), `pnpm`, Node 20+.
- **Styling:** Tailwind CSS v4 bound via `@theme` directly to semantic CSS custom properties defined in `src/site/theme.css`. Zero dependency on the legacy 9,046-line `style.css`.
- **Interactivity:** `@astrojs/react` for interactive islands only; **shadcn/ui** used selectively inside React islands and the dev-only `/_review` workbench (`Dialog`/`Command` for search, `Popover` for `<CivicFact>`, `Tabs`/`Select`/`Input` for DPWH filtering, `Accordion` for FAQs, `Table`/`Textarea`/`Button` for `/_review`). Static reading pages remain 0-KB-JS `.astro` components using Tailwind utilities on the exact same CSS tokens.
- **Charts & Maps:** Chart.js (`react-chartjs-2` or lightweight Chart.js canvas island) hydrated with `client:visible` on `/statistics` (reading `chartPalette` from `municipality.config.ts`); OpenStreetMap `<iframe>` embed (no Leaflet).
- **Live Client Queries:** Lightweight client fetch (`useWeather`, `useCurrency` — TanStack Query or slim custom fetch hook, left to builder) for Open-Meteo and Frankfurter USD→PHP, **with explicit `Live` (timestamped), `Loading…`, and `Unavailable / Retry` UI states** (no silent static fallbacks).
- **SEO & Discoverability:** `@astrojs/sitemap` generating `sitemap-index.xml` / `sitemap-0.xml`, plus `public/robots.txt`, localized `<link rel="alternate" hreflang="en|fil">`, and per-route localized `<title>` / Open Graph metadata.

### 5.2 Modular Multi-Municipality Template (`src/core/` + `src/site/`)

To allow swapping the entire portal to a different municipality by replacing one folder, enforce a strict one-way dependency boundary: **`src/core/` may import from `src/site/` ONLY through typed config/content/slot contracts; `src/core/` must never hardcode Bagac copy, Bagac hex colors, or Bagac architectural imagery.**

```text
src/
├── core/                         # 100% municipality-agnostic civic engine
│   ├── layouts/                  # BaseLayout.astro, PageShell.astro
│   ├── components/               # Static 0-KB-JS .astro components (ServiceGrid,
│   │                             #   ServiceDetail, HistoryTimeline, LegislativeList,
│   │                             #   ProvenanceLedger, WikiActionBar, CivicFact)
│   ├── islands/                  # Hydrated React + shadcn/ui islands:
│   │                             #   SearchModal, DPWHTable, StatsCharts,
│   │                             #   LiveStatusBar, CivicFactPopover, ReviewWorkbench
│   ├── schemas/                  # Zod schemas for Content Collections & _staging queue
│   ├── i18n/                     # Generic UI chrome dictionary (EN + FIL) & route helpers
│   └── lib/                      # GitHub URL builders (edit/history/issue), search index
│
├── site/                         # <-- SWAP THIS DIRECTORY FOR ANOTHER MUNICIPALITY
│   ├── municipality.config.ts    # Identity, province, geo, hotlines, LGU channels,
│   │                             #   repo URL/branch, license, chartPalette, feature flags
│   ├── theme.css                 # Semantic CSS variables (colors, radii, fonts, textures)
│   │                             #   consumed by BOTH Tailwind v4 and shadcn/ui
│   ├── assets/                   # Logos, favicon, OG banner, local engraved SVG motifs
│   ├── motifs/                   # Pluggable static .astro slots (0 KB JS):
│   │                             #   HeaderCornice.astro, SearchFrame.astro,
│   │                             #   MotifDivider.astro, OriginCard.astro
│   ├── slots/                    # Optional pluggable React island slots (e.g. custom
│   │                             #   HeroWidgetSlot, SidebarSlot) rendered via named Astro slots
│   └── content/                  # Single-source-of-truth Astro Content Collections
│       ├── categories/           # 10 canonical service categories (EN + FIL)
│       ├── services/             # 57 services (1 file per service or validated collection)
│       ├── finance/              # FY 2024 BLGF SRE (single source for /budget & /statistics)
│       ├── dpwh/                 # 118 DPWH contract rows + summary metadata
│       ├── statistics/           # Population, barangays, poverty, CMCI pillars (consumed!)
│       ├── legislative/          # Verified ordinances & resolutions
│       ├── news/                 # Single source for homepage teasers + /news + /news/[slug]
│       ├── history/              # Timeline entries + origin folklore metadata
│       └── _staging/             # Candidate scraped records awaiting /_review approval
│
└── pages/                        # Thin Astro route wrappers delegating to src/core/
    ├── index.astro               # English routes (/)
    ├── ...
    ├── fil/                      # Filipino routes (/fil/...) sharing core page templates
    └── _review/                  # Local dev-only scraped-data workbench (excluded in prod build)
```

**Slot contract for both static motifs and React islands:**
- `src/site/motifs/index.ts` exports optional static `.astro` slot components (`HeaderCornice`, `SearchFrame`, `MotifDivider`, `OriginCard`). If a new municipality leaves a slot undefined, `src/core/` falls back to clean neutral borders/spacing.
- `src/site/slots/index.ts` exports optional React island slot components (e.g., `HeroCounterIsland`, `SidebarIsland`) that `src/core/` layouts mount inside named Astro `<slot>` positions with explicit hydration directives (`client:load` / `client:visible`), enabling municipality-specific interactive widgets without editing `src/core/`.

### 5.3 Unified Content Collections & Provenance Schema

Every Content Collection record includes a shared `provenance` schema:

```ts
provenance: z.object({
  sourceName: z.string(),
  sourceUrl: z.string().url().optional(),
  sourceTier: z.enum([
    "primary-official",   // bagac.gov.ph, PSA, BLGF, DPWH, DTI-CMCI, Filipizen
    "official-social",    // Verified LGU Facebook advisories/announcements
    "news-civic",         // 1Bataan, PIA, PNA, PhilAtlas, credible regional reporting
    "folklore-historical",// Local oral history / name-origin folklore
    "unverified-legacy"   // Migrated legacy record awaiting primary source verification
  ]),
  retrievedAt: z.string().optional(), // ISO date YYYY-MM-DD (required for all tiers except unverified-legacy)
  excerpt: z.string().optional(),
})
```

**Legacy provenance migration policy (owner decision):**
- Migrated records that already have verified sources (`finance`, `dpwh`, `legislative`) keep their primary `sourceUrl` and `retrievedAt` dates.
- Migrated legacy records lacking per-record retrieval dates/URLs (legacy service entries, officials/barangays, news, history timeline, CMCI/PSA stats) use `sourceTier: "unverified-legacy"` and render honestly in `<CivicFact>` and `/data-sources` as *"Source pending verification"* — allowing a clean launch followed by incremental verification via Gemini research + `/_review`.
- `OriginCard` (*Lumbak + Tagak* legend and *Bakaw* etymology) ships with grounded bilingual copy tagged `sourceTier: "folklore-historical"`.

Key data integrity fixes enforced at build time:
- **Categories (10 canonical — agent recommendation, owner-delegated):** Keep **10 canonical categories** (preserving the balanced 5×2 "Ten Doors" grid) across `/services`, `/services/[category]`, search filters, and `/sitemap` (eliminating `/services/online` and `/services/government` 404s):
  - Reassign the 5 Filipizen `online` billing URLs into `business` (New Business, Renew Business, Business Billing) and `tax-payments` (Real Property Tax, Payment Order), tagged `isOnline: true` + `externalUrl` so they surface both inside their natural resident category and via an `Online / Filipizen` filter/badge.
  - Fold the 2 `government` admin services (`general-services` → `infrastructure`, `human-resource` → `certificates`) and cross-link them from `/government`.
- **Services (~80 unified entries — agent recommendation, owner-delegated):** Unify `services.json`, `categoriesContent.ts`, and `serviceDetailsContent.ts` into a single `services` collection (one file per service so GitHub Edit / View History links target individual services cleanly):
  - Keep all 57 existing catalog entries (52 internal — 18 full + 34 `isPartial: true` — plus 5 external Filipizen URLs opening in a new tab).
  - Retire the 3 orphaned duplicate slugs (`mswdo`, `municipal-civil-registrar`, `municipal-general-services`) by merging any unique verified details into their canonical slugs (`mswdo-services`, `civil-registrar`, `general-services`).
  - **Promote the ~23 extra cards currently in `categoriesContent.ts`** (e.g., Dental Services, ALS, Day Care, Zoning Clearance, RSBSA) into `isPartial: true` service records so no currently displayed municipal service is lost and **100% of category cards resolve to a real page or external link** (fixing the 31/60 unclickable cards).
- **News (agent call):** Single `news` collection drives homepage teasers and `/news`. Summary-only items (including the 5 migrated entries) render as self-contained cards with an optional outbound source link and no dead "Read More" button; `/news/[slug]` detail pages are generated only when an item has full `body` content (fixing `/news/[id]` 404s without fabricating copy).
- **Statistics / CMCI:** Consume `src/site/content/statistics/` directly in `/statistics` and charts (eliminating the unconsumed `public/data/competitive-index.json` duplicate).
- **Sitemap & Officials:** Fix `/government/officials` dead link to `/government`.

### 5.4 Static Bilingual Routing & Dual-Language Search
- **URLs:**
  - English (default): `/`, `/services`, `/services/[category]`, `/service-details/[slug]`, `/government`, `/statistics`, `/budget`, `/legislative`, `/legislative/ordinance-framework`, `/legislative/resolution-framework`, `/news`, `/news/[slug]`, `/faq`, `/contact`, `/data-sources`, `/accessibility`, `/privacy`, `/terms`, `/sitemap`.
  - Filipino: exact mirror under `/fil/...` (`/fil`, `/fil/services`, `/fil/service-details/[slug]`, etc.).
- **Legacy `?lang=fil` compatibility:** A tiny inline head script (or client redirect helper) redirects `?lang=fil` to the equivalent `/fil/...` path and preserves language preference in `localStorage` (`betterbagac-lang`), while the header `EN | FIL` toggle links directly to the counterpart static route (works even with JavaScript disabled!).
- **Missing Filipino translations (29 catalog entries) & English legal bodies:** Inside `/fil/...`, all navigation, labels, notices, headings, and provenance chrome render in Filipino; individual service titles/descriptions without verified Filipino copy fall back cleanly to English with an explicit inline option in `<CivicFact>` to contribute a Filipino translation. Legal bodies (`/fil/terms`, `/fil/privacy`) keep English body text with a clear Filipino notice until verified Filipino legal text exists.
- **Dual-language search:** Build a static bilingual JSON search index at build time containing both `en` and `fil` titles, descriptions, offices, and keywords so Filipino queries match directly inside the `SearchModal` island (and optionally pair with Pagefind for full-site search — left to builder).

### 5.5 Inline Provenance (`<CivicFact>`) & Wikipedia-Style GitHub Contributions

Every verifiable block (stat metric, service quick-stat/card, DPWH row, legislative record, official entry, news item, origin legend) renders with a quiet inline source stamp (e.g., `BLGF · 2026-11-09`) and `data-provenance` attributes pointing to its Content Collection metadata and exact repo file path.

- **Single shared popover island (`CivicFactPopover`):** One lightweight React + shadcn `Popover` island per page listens for hover/focus (desktop) and tap (mobile/touch) on provenance triggers. This avoids hydrating dozens of separate React roots while guaranteeing WCAG keyboard and mobile accessibility.
- **Popover contents:**
  1. Source tier badge (`Primary Official`, `Official Social`, `News & Civic`, `Folklore`), publisher name, retrieval date, and **Verify original source ↗** link.
  2. **Wikipedia-style contribution actions** (100% static URLs built from `municipality.config.ts` repo metadata + the record's exact file path):
     - **Report issue** → pre-filled GitHub Issue Form (`issues/new?template=data-correction.yml&record=...&page=...&current=...`) — works in browser and GitHub mobile app.
     - **Edit source file** → direct GitHub file editor (`github.com/<owner>/<repo>/edit/main/src/site/content/...`).
     - **View history** → direct GitHub commit log (`github.com/<owner>/<repo>/commits/main/src/site/content/...`).
     - **Copy citation** → copies formatted plain-text citation (`Source, Date, URL`).
     - Quiet fallback link: `Email volunteer@betterbagac.org` for residents without GitHub accounts.
- **Page-level Wikipedia action strip:** Content pages display a compact **Read · Edit this page · View history · Report issue** bar linking directly to that page's source file on GitHub.
- **GitHub Issue Templates:** Ship structured `.github/ISSUE_TEMPLATE/` YAML forms (`data-correction.yml`, `missing-service-info.yml`, `filipino-translation.yml`) so redirected residents get clean, guided fields.

### 5.6 Public `/data-sources` Page & Local Dev-Only `/_review` Workbench
- **Public read-only `/data-sources` (and `/fil/data-sources`):** Auto-generated at build time from all Content Collections' provenance metadata. Displays the 4-stage aggregation/verification pipeline (Discover → Stage → Human Check → Publish), dataset coverage (e.g., 18 full / 34 partial services), source tiers, retrieval dates, and direct links to primary sources and GitHub file histories.
- **Local dev-only `/_review` workbench (Phase 2 — immediately after Phase 1 public site cutover on Vercel):**
  - Enabled strictly when `import.meta.env.DEV` is true (excluded from production Vercel static builds via Astro build guard / route filtering).
  - Reads candidate JSON/YAML records placed in `src/site/content/_staging/` by Gemini/Antigravity research sessions or scraping scripts.
  - **Editing & write-back model (agent recommendation, owner-approved):** Uses a **generic schema-validated whole-file diff + inline editor** (creating or replacing one file per staged candidate, validated against its Zod collection schema) rather than bespoke per-collection form UIs or sub-row patchers. Works cleanly with one-file-per-record collections (`services`, `legislative`, `news`, `history`) and whole-file snapshots (`finance`, `dpwh`, `statistics`).
  - Each staged item shows: target file path, source tier badge, clickable source URL, exact quoted excerpt, retrieval date, side-by-side **Current vs. Proposed** diff, and an inline validated editor.
  - Clicking **Approve & Write** calls a dev-only local Astro endpoint (`/_review/api`) that validates the record against the target Zod schema, writes it to `src/site/content/...`, and removes/archives the staged file — leaving a clean `git diff` for the maintainer to review and commit. Clicking **Reject** discards the staged candidate.

---

## 6. Visual Design System — Bagac Pack: "Plaza & Baldosa" (Decided)

Codifies Bagac's `src/site/theme.css` and `src/site/motifs/` pack (warm Las Casas Filipinas de Acuzar architecture + calm Gruvbox-coffee readability, never a resort brochure):

### 6.1 Color Tokens (`src/site/theme.css`)
| Role | Token | Hex | Usage & Contrast |
| --- | --- | --- | --- |
| Main ground | `--bg-ground` | `#F6F1E7` | Lime Plaster — primary reading surface |
| Alternating band | `--bg-band` | `#EAE0CE` | Piedra Stone — hero & alternating section bands |
| Card / table surface | `--bg-surface` | `#FCF9F2` | Warm Paper — cards, tables, panels |
| Primary ink | `--ink` | `#2B1D14` | Narra Timber — headings, body, table headers (14.2:1 on plaster) |
| Muted ink | `--ink-muted` | `#5E4B3C` | Stone Muted — captions, breadcrumbs, metadata (6.9:1 on plaster) |
| Structural border | `--border` | `#D6C6AC` | Stone Rule — 1px hairline card & table dividers |
| Primary accent | `--accent` | `#9A3D24` | Baldosa Terracotta — primary CTAs, active nav, hover border (6.4:1 with white) |
| Accent pressed | `--accent-hover` | `#7A2E1A` | Baldosa Press — pressed/hover CTA state (9.2:1 with white) |
| Decorative mark | `--accent-brass` | `#B08D4F` | Aged Brass — engraved motif dividers & fine cornice accents (not body text) |
| Verified / complete | `--status-ok` | `#1F5E48` | Herb Verified — verified records & completed projects (7.5:1 with white) |
| Ongoing / partial | `--status-warn` | `#8A4610` | Toasted Ochre — ongoing projects & partial notices (6.3:1 with white) |
| Emergency / error | `--status-alert` | `#B82924` | Alert Vermilion — 911 emergency strip & form errors only (5.8:1 with white) |

- **Chart palette (`municipality.config.ts`):** Warm earth & civic slate ramp harmonized to Plaza & Baldosa (`#9A3D24`, `#2B1D14`, `#1F5E48`, `#B08D4F`, `#3D5A6C`, `#C26D3A`, `#5E4B3C`, `#7A8C6E`).
- **Logo & OG assets:** Retain the existing BetterBagac mark silhouette; recolor SVGs and Open Graph banner to Narra (`#2B1D14`), Baldosa Terracotta (`#9A3D24`), and Warm Paper (`#FCF9F2`).

### 6.2 Typography (Owner Pick: Option 1)
- **Headings (`--font-display`):** **Newsreader** (editorial optical-size serif) — `h1`, `h2`, card titles. Never combined with a second serif.
- **Body, UI & Tables (`--font-body`):** **IBM Plex Sans** with `font-variant-numeric: tabular-nums` on all figures, fees, populations, and peso columns.
- **Identifiers & Stamps (`--font-mono`):** **IBM Plex Mono** used strictly for contract IDs (`24CA0042`), fiscal years (`FY 2024`), dates (`2026-10-25`), and provenance stamps.
- Fonts self-hosted via `@fontsource` (or preloaded subsetted WOFF2) so builds never fail offline and mobile loads stay fast. *(Agent call: prefer `@fontsource` self-hosted subsets over external Google Fonts `<link>` so `pnpm build` has zero external network warnings.)*

### 6.3 Geometry, Motifs & Motion
- **Corners:** Architectural precision — `3px` containers/cards, `2px` controls/inputs/buttons/stamps, `50%` only for true circles (step numbers, status dots).
- **Elevation:** Zero resting drop shadows on content cards. Depth comes from Plaster/Stone banding, `1px` Stone Rules, and `2px` Narra divider rules. Hover snaps card borders to Baldosa Terracotta (`#9A3D24`) and warms surface fill (`#FCF9F2` → `#FFFFFF`).
- **Bagac Motifs (`src/site/motifs/`):**
  - `HeaderCornice.astro`: 4px Baldosa Terracotta cornice band beneath the sticky header.
  - `SearchFrame.astro`: Subtle Capiz-shell window lattice backdrop used *only* around the homepage search counter.
  - `MotifDivider.astro`: Minimalist single-line engraving of **Lumbak** (twin coastal hills curving around Bagac Bay) and **Tagak** (white herons in flight) in Narra & Terracotta/Brass.
  - `OriginCard.astro`: Archival **"Why It's Called Bagac"** marginalia card paired with the homepage history timeline, covering the *Lumbak + Tagak* legend and *Bakaw* mangrove etymology, explicitly stamped `Local Folklore · Oral History`.
- **Icons & Motion:** Thin 1.5px outline icons (e.g., Lucide) replacing heavy filled Bootstrap icons. Remove scroll-reveal opacity-hiding animations; render content immediately with crisp `120ms` color/border transitions and `2px` Terracotta focus rings (`outline-offset: 2px`).
- **Mobile navigation:** Keep the `EN | FIL` toggle permanently visible beside the mobile menu button.

---

## 7. Agentic Workflow Updates (Synced With This Rewrite)

When the Astro rewrite lands (and in `AGENTS.md` updates):
- **Delegation:** Keep `delegate-dsh` (`~/.dsh/models/deepseek-v4.1-flash.yml`) for implementation, refactors, data migrations, test/typecheck loops, and read-only diff reviews. Keep planning, architecture, visual verification (browser subagent), final `git diff`/build verification, and live civic research native to Gemini/Antigravity.
- **Expanded Government & Civic Research Protocol:** Research is **not limited to `.gov.ph`** — agents may use any credible source (official portals, verified LGU social pages, PSA/BLGF/DPWH/CMCI, PhilAtlas, 1Bataan, PIA/PNA, reputable regional news, historical archives), provided every candidate record is written to `src/site/content/_staging/` with `sourceTier`, `sourceUrl`, `retrievedAt`, and `excerpt` for human approval in `/_review`.

---

## 8. Explicit Boundaries: What Is Left to the Builder

The implementation planner / builder may settle these details without revisiting the owner:
- Exact Astro Content Collection file granularity (e.g., one YAML/MD file per service vs. grouped files, provided GitHub Edit/History URLs map cleanly to individual or logical files — note: **one file per service is strongly preferred** so Wikipedia-style "Edit this service" and "View history" work cleanly per service!).
- Exact live-query client helper for weather/currency (lightweight native `fetch` hook vs. `@tanstack/react-query`, as long as `Live`/`Loading`/`Unavailable + Retry` states work cleanly and bundle size stays minimal).
- Exact search engine implementation (build-time bilingual JSON autocomplete index vs. Pagefind + autocomplete, provided both EN and FIL queries match immediately).
- Exact Tailwind v4 CSS file wiring and shadcn/ui component primitives installed (`lucide-react`, Radix/Base-UI primitives).
- Whether legacy `/services/<category>.html` rules in `vercel.json` use permanent `308` redirects or transparent rewrites (must not 404).
- Exact dev-only route exclusion mechanism so `/_review` and `/_review/api` never appear in production static output (`dist/`).
- Automated verification setup (e.g., Vitest/Astro check/link-checker script in `package.json` to verify zero dead internal links and schema validity on every build).
