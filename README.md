# BetterBagac

A community-built, 100% static civic portal for the Municipality of Bagac, Bataan, giving
residents a single place to check local government services, public records, budgets,
statistics, legislative records, and history in English and Filipino.

> This is an independent, volunteer-run project and is not an official website of the
> Municipality of Bagac.

## Features

- **Unified service directory** — 10 canonical categories and 80 unified services: 19 full
  authored guides plus 61 partial entries (including 5 external Filipizen business/tax billing
  services that open in a new tab). Zero orphaned slugs and zero `.html` routes.
- **Static bilingual site** — English at `/` with mirrored Filipino routes under `/fil/...`,
  localized `<html lang>`, title, canonical, and `hreflang` alternates, plus a tiny `?lang=fil`
  bridge for legacy bookmarks. The `EN | FIL` header toggle works without JavaScript.
- **Dual-language search** — build-time search index over English and Filipino titles,
  descriptions, offices, categories, and keywords; Filipino queries like `"sertipiko"` and
  `"amilyar"` match directly in the search dialog.
- **Inline provenance & civic contribution** — `<CivicFact>` combines facts with quiet source
  stamps; one shared popover shows source tier, retrieval date, verify link, copy citation, and
  Wikipedia-style GitHub **Edit source**, **View history**, and **Report issue** links plus an
  email fallback (`volunteer@betterbagac.org`). Every content page also carries a
  **Read · Edit this page · View history · Report issue** bar.
- **Public `/data-sources` ledger** — auto-generated from all Content Collections: record
  counts, verified vs. unverified-legacy counts, source tiers, retrieval dates, the
  Discover → Stage → Human Check → Publish methodology, and direct GitHub history links.
- **Budget and transparency** — FY 2024 BLGF Statement of Receipts and Expenditures (SRE)
  summary metrics and a category-filterable, text-searchable 118-row DPWH projects table with
  tabular peso figures, per-row provenance, and "Load more" pagination.
- **Statistics** — population trends, 14 barangays, poverty estimates, FY 2024 finance summary,
  and CMCI 2016–2024 pillar scores read from the `statistics` collection, with Chart.js charts
  confined to a selective island.
- **Legislative records** — verified ordinances and resolutions, plus framework pages for each
  with honest empty states.
- **Government & history** — municipal officials, offices, and 14 barangays; a timeline plus the
  bilingual *Lumbak + Tagak* / *Bakaw* folklore `OriginCard` explicitly stamped as oral history.
- **News** — a single `news` collection powers homepage teasers and `/news` cards; detail pages
  exist only when full body copy is present.
- **Honest live widgets** — Open-Meteo weather and Frankfurter USD→PHP exchange rate with
  explicit `Loading…`, timestamped `Live`, and `Unavailable` + `Retry` states (no silent static
  fallbacks), plus a click-to-load OpenStreetMap interactive map facade.
- **Plaza & Baldosa design** — the Las Casas heritage civic reading room: Lime Plaster
  `#F6F1E7`, Piedra Stone `#EAE0CE`, Warm Paper `#FCF9F2`, Narra ink `#2B1D14`, Baldosa
  Terracotta `#9A3D24`, Aged Brass `#B08D4F`; self-hosted Inter Variable and IBM Plex Mono;
  3px/2px corners; zero resting card shadows; a 4px terracotta cornice, Capiz search frame,
  geometric Baldosa divider, and OriginCard folklore card.
- **Zero-JS reading pages** — static Astro pages for legal, accessibility, sitemap, 404,
  government, and data-sources routes ship no React islands; only focused interactive islands
  hydrate.

## Tech Stack

| Category | Tools |
| --- | --- |
| Runtime | [Node.js 20+](https://nodejs.org/) |
| Framework | [Astro 5](https://astro.build/) (`output: "static"`) |
| Language | [TypeScript 5](https://www.typescriptlang.org/) (strict) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) via `@tailwindcss/vite`, semantic CSS tokens |
| Interactivity | [React 18](https://react.dev/) + selective local shadcn/ui primitives via `@astrojs/react` |
| Charts | [Chart.js](https://www.chartjs.org/) + [react-chartjs-2](https://react-chartjs-2.js.org/) (island only) |
| Icons | [lucide-react](https://lucide.dev/) |
| Content | Astro 5 Content Layer (`glob()` loader) + [Zod](https://zod.dev/) schemas |
| Fonts | Self-hosted `@fontsource` (Inter Variable, IBM Plex Mono) |
| SEO | `@astrojs/sitemap` (`sitemap-index.xml` / `sitemap-0.xml`) + `robots.txt` |
| Maps & live data | Click-to-load OpenStreetMap facade, Open-Meteo, Frankfurter |
| Testing | [Vitest](https://vitest.dev/) + Testing Library (unit, schema, island, post-build `dist/` audit) |
| Tooling | [Biome](https://biomejs.dev/) (lint + format, 0 errors / 0 warnings), [pnpm](https://pnpm.io/) |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer
- [pnpm](https://pnpm.io/) (`corepack enable` provides it)

### Devcontainer (Recommended)

1. Install [Docker](https://www.docker.com/) and the Dev Containers extension for your editor
2. `git clone https://github.com/betterbagac/betterbagac.git`
3. Open the repository in your editor and reopen in the devcontainer — dependencies install
   automatically
4. Run `pnpm dev` and open <http://localhost:4321> (forward port 4321 if your editor only
   forwards the legacy 3000 port)

### Manual Setup

```sh
git clone https://github.com/betterbagac/betterbagac.git
cd betterbagac
pnpm install
pnpm dev
```

The dev server runs at <http://localhost:4321>.

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Astro development server at `http://localhost:4321` |
| `pnpm build` | Type-check (`astro check`) and build the static production site into `dist/` |
| `pnpm preview` | Preview the production build locally |
| `pnpm test` | Run Vitest (includes the post-build `dist/` audit; run `pnpm build` first) |
| `pnpm lint` | Run Biome checks (lint + format); baseline is 0 errors / 0 warnings |
| `pnpm fix` | Run Biome and apply safe autofixes |

Before finishing changes, run:

```sh
ASTRO_TELEMETRY_DISABLED=1 pnpm build && pnpm test && pnpm lint
```

## Project Structure

```text
betterbagac/
├── src/
│   ├── core/                  # 100% municipality-agnostic civic engine
│   │   ├── components/        # 0-KB-JS .astro components (Header, Footer, CivicFact, ...)
│   │   ├── i18n/              # Generic EN/FIL chrome strings + route helpers
│   │   ├── islands/           # Selective React islands + local ui/ shadcn primitives
│   │   ├── layouts/           # BaseLayout.astro, PageShell.astro
│   │   ├── lib/               # search, GitHub URLs, provenance aggregation, services
│   │   ├── pages/             # Shared page templates
│   │   └── schemas/           # Zod schemas (provenance, municipality, collections)
│   ├── site/                  # ← municipality pack: swap to re-skin/re-purpose
│   │   ├── municipality.config.ts  # identity, LGU channels, links, repo, license, geo, chartPalette
│   │   ├── theme.css          # Plaza & Baldosa tokens mapped to Tailwind v4 + shadcn
│   │   ├── assets/            # logos, favicon, Open Graph banner
│   │   ├── motifs/            # HeaderCornice, SearchFrame, MotifDivider, OriginCard
│   │   ├── slots/             # optional React island slots (null for Bagac)
│   │   └── content/           # Astro Content Collections (categories, services, finance, ...)
│   ├── pages/                 # Thin English route wrappers
│   │   ├── fil/               # Mirrored Filipino route wrappers
│   │   └── 404.astro          # Localized 404 (EN + /fil/404)
│   ├── content.config.ts      # Astro 5 Content Layer registration
│   └── styles/global.css      # Tailwind v4 import, fonts, @theme binding, base layer
├── public/
│   ├── assets/images/         # logos, favicon, Open Graph banner
│   ├── _redirects             # Cloudflare Pages 308 redirects (mirrors vercel.json)
│   ├── robots.txt             # Points to https://betterbagac.org/sitemap-index.xml
├── tests/                     # Vitest: schemas, content integrity, islands, config, dist audit
├── .agents/skills/astro-plaza-conventions/SKILL.md  # Implementation guardrails
├── .github/ISSUE_TEMPLATE/    # data-correction, missing-service-info, filipino-translation forms
├── astro.config.mjs           # Static output, React, sitemap, i18n routing, Tailwind v4
├── vercel.json                # Vercel 308 redirects
├── biome.json                 # Lint + format config
└── vitest.config.ts
```

## Routes

Every route is also served under `/fil/...` (for example `/fil/services`, `/fil/budget`,
`/fil/service-details/birth-certificate`, `/fil/data-sources`, `/fil/404`).

| Route | Page |
| --- | --- |
| `/` | Homepage: errand counter search, civic ledger, live bar, Ten Doors, news, history, map |
| `/services` | All services with search and category grid |
| `/services/[category]` | One of 10 canonical service categories |
| `/service-details/[slug]` | 75 internal service guides/partial records (external Filipizen entries link out) |
| `/government` | Officials, offices, and 14 barangays |
| `/statistics` | Population, finance summary, poverty, and competitiveness charts |
| `/budget` | FY 2024 SRE summary and 118-row DPWH projects table |
| `/legislative` | Verified ordinances and resolutions |
| `/legislative/ordinance-framework` | Ordinance framework |
| `/legislative/resolution-framework` | Resolution framework |
| `/news` | News and updates cards |
| `/news/[slug]` | News detail (only for items with full body copy) |
| `/data-sources` | Public provenance ledger, source tiers, methodology, GitHub history |
| `/faq` | Frequently asked questions |
| `/contact` | Municipality contact channels (attributed to the LGU) and volunteer inbox |
| `/accessibility` | Accessibility statement (working toward WCAG 2.1 Level AA) |
| `/privacy`, `/terms` | Legal pages (no analytics; MIT code / CC0 1.0 content) |
| `/sitemap` | Human-readable sitemap |
| `/404` | Not found (localized at `/fil/404`) |

## Data Sources & Provenance

- **Local officials, offices, barangays, and service details** — Municipality of Bagac
  (`bagac.gov.ph`) and verified LGU channels; migrated legacy records are tagged
  `unverified-legacy` until primary sources are verified.
- **Population and barangays** — Philippine Statistics Authority (PSA).
- **Competitiveness** — DTI Cities and Municipalities Competitiveness Index (CMCI).
- **Financial data** — Bureau of Local Government Finance (BLGF), FY 2024 Statement of Receipts
  and Expenditures (Final), retrieved `2026-11-09`.
- **Infrastructure projects** — DPWH Transparency Portal (`transparency.dpwh.gov.ph`), 118 rows
  as of `2026-10-25`.
- **Legislative records** — Sangguniang Bayan records and `ordinances.ph`, 2 verified records as
  of `2026-10-25`.
- **Live weather** — Open-Meteo (`api.open-meteo.com`).
- **Live exchange rate** — Frankfurter (`api.frankfurter.dev`).
- **Map** — OpenStreetMap embed.
- **External billing** — Filipizen (`filipizen.com`), 5 absolute links opening in a new tab.

Datasets live in `src/site/content/` and are validated against Zod schemas at build time.
Update them there; every record carries a `provenance` block (`sourceName`, `sourceUrl`,
`sourceTier`, `retrievedAt`, optional `excerpt`).

## Deployment

The site builds to a fully static `dist/` folder and deploys to either host at zero server
runtime cost:

- **Vercel (primary):** connect the repository, use build command `pnpm build` and output
  directory `dist`. `vercel.json` permanently redirects (`308`) `/transparency` to
  `https://transparency.betterbagac.org/`, `/sitemap-page` to `/sitemap`, and all 10 legacy
  `/services/<category>.html` URLs to `/services/<category>`.
- **Cloudflare Pages (mirror):** use build command `pnpm build` and output directory `dist`.
  `public/_redirects` is copied into `dist/_redirects` and carries the same 308 rules as
  `vercel.json`; keep both files in sync when redirects change.
- **Two-host boundary:** `transparency.betterbagac.org` is a separate config-only fork of
  `bettergovph/transparency-portal` for the FY2027 budget record. Never merge it into this repo;
  `/transparency` links out to it.
- **Build metadata:** `sitemap-index.xml`, `sitemap-0.xml`, `robots.txt`, and `_redirects` are
  emitted in `dist/`. Do not run a server runtime, functions, database, or analytics layer.

## Customising for Another LGU

The portal is split into a reusable engine (`src/core/`) and a swappable municipality pack
(`src/site/`). To reuse it for another municipality, **replace `src/site/`** and leave
`src/core/` generic:

| File / Directory | Purpose |
| --- | --- |
| `src/site/municipality.config.ts` | Municipality name/province, LGU contact channels, official links, hotlines, geo coordinates, repo metadata, license, volunteer inbox, `chartPalette` |
| `src/site/theme.css` | Palette, radii, and font tokens (mapped automatically into Tailwind v4 and shadcn variables) |
| `src/site/assets/` | Logo variants, favicon, and Open Graph banner (mirror into `public/assets/images/` for static URLs) |
| `src/site/motifs/` | Static `.astro` motif slots (`HeaderCornice`, `SearchFrame`, `MotifDivider`, `OriginCard`) |
| `src/site/slots/index.ts` | Optional municipality React island slots (`HeroCounterSlot`, `SidebarSlot`) |
| `src/site/content/` | All 9 Content Collections (categories, services, finance, dpwh, statistics, legislative, news, government, history) |

Rules for a safe fork:

- Never put municipality names, domains, or brand hex literals in `src/core/` — the isolation
  test (`tests/core/modularity-isolation.test.ts`) fails if `Bagac`, `betterbagac.org`, or
  Plaza & Baldosa hex values appear there.
- Provide English and Filipino copy for chrome and content; missing Filipino fields fall back to
  English with an explicit translation-missing indicator.
- Keep `src/pages/` wrappers thin; shared page templates live in `src/core/pages/`.
- Re-run `ASTRO_TELEMETRY_DISABLED=1 pnpm build && pnpm test && pnpm lint` after swapping the pack.

### Styling contract

All active styling is Tailwind CSS v4 bound to `src/site/theme.css` through
`src/styles/global.css`. Components consume semantic tokens (`bg-ground`, `bg-band`,
`bg-surface`, `text-ink`, `text-ink-muted`, `border-border`, `bg-accent`, etc.) rather than
hardcoded hex values. See `DESIGN.md` for the shipped Plaza & Baldosa system.

## License

- **Source code:** [MIT License](https://opensource.org/licenses/MIT). Free to use, copy,
  modify, and distribute with the MIT notice preserved.
- **Civic content and compiled data:** **Public Domain (CC0 1.0)** — factual civic information
  and compiled datasets may be reused without attribution; attribution to the volunteer project
  is appreciated.
- **Third-party material:** PDFs, documents, logos, trademarks, and other materials owned by
  the Municipality, national agencies, or other third parties retain their original owners'
  rights. See `/terms` for the full statement.

## Contributing

1. Fork the repository and create a branch from `main`
2. Make your changes, running `ASTRO_TELEMETRY_DISABLED=1 pnpm build && pnpm test && pnpm lint`
3. Open a pull request describing what changed and why

Residents can also report corrections, missing service information, or Filipino translations
through the GitHub Issue Forms in `.github/ISSUE_TEMPLATE/`, via the inline `<CivicFact>`
popover actions, or by emailing `volunteer@betterbagac.org`. Please cite a credible source
(primary official, verified LGU social, news/civic, or folklore/historical) with a retrieval
date; unsourced data is not merged as verified.

If inside a devcontainer, you may have to set your name and email:

```sh
git config set user.name "<YOUR NAME>"
git config set user.email "<YOUR EMAIL>"
```

## Documentation

| Document | Purpose |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Agent conventions, research protocol, non-negotiables, commands, and verification baseline |
| [.agents/skills/astro-plaza-conventions/SKILL.md](.agents/skills/astro-plaza-conventions/SKILL.md) | Astro 5 + Tailwind v4 + Plaza & Baldosa implementation guardrails |
| [PRODUCT.md](PRODUCT.md) | Product purpose, users, capabilities, constraints, evidence, and principles |
| [DESIGN.md](DESIGN.md) | Plaza & Baldosa design system: palette, typography, geometry, motifs, and components |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Verified architecture: collections, routes, islands, provenance, redirects, tests, boundaries |
| [PROJECT.md](PROJECT.md) | Working notes: Phase 1 status, two-host boundaries, upstream status, and Phase 2 backlog |

## Credits

Originally adapted from [BetterSolano's React + TypeScript migration](https://github.com/BetterSolano/bettersolano/tree/react-typescript/react-app); now maintained as an independent Astro 5 product for Bagac.
