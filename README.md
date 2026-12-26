# BetterBagac

A community-built web portal for the Municipality of Bagac, Bataan, giving residents a single place to access local government services, public records, statistics, and financial data.

> This is an independent, volunteer-run project and is not an official website of the Municipality of Bagac.

## Features

- **Government services directory** — 57 catalog entries: 52 internal `/service-details/<slug>` pages (18 matched authored pages and 34 partial catalog-backed pages) plus 5 external Filipizen billing links that open in a new tab
- **Budget and transparency** — FY 2024 Statement of Receipts and Expenditures (SRE) summary metrics from BLGF data and a category-filterable 118-row DPWH projects table
- **Statistics** — population trends, barangay distribution, poverty estimates, and competitiveness pillar scores (competitiveness data is currently rendered in page/chart code; `public/data/competitive-index.json` is an unconsumed snapshot)
- **Legislative records** — verified ordinances and resolutions, with framework pages for each
- **Bilingual content** — English and Filipino through a custom React `LanguageContext` (not i18next)
- **Search** — autocomplete search across municipal services
- **Homepage widgets** — live weather from Open-Meteo and USD→PHP rate from Frankfurter via TanStack Query, plus an OpenStreetMap embed iframe; static fallbacks currently render while loading or on error
- **Supporting pages** — accessibility statement, FAQ, privacy policy, terms, and sitemaps

## Tech Stack

| Category | Tools |
| --- | --- |
| Runtime | [Node.js 20+](https://nodejs.org/) |
| Framework | [Next.js 14](https://nextjs.org/) (App Router) |
| Language | [TypeScript 5](https://www.typescriptlang.org/) |
| UI | [React 18](https://react.dev/) |
| Data fetching | [TanStack Query](https://tanstack.com/query/latest) |
| Charts | [Chart.js](https://www.chartjs.org/) + [react-chartjs-2](https://react-chartjs-2.js.org/) |
| Maps | OpenStreetMap embed iframe (Leaflet packages remain installed but unused) |
| i18n | Custom `LanguageContext` (English/Filipino; i18next packages remain installed but unused) |
| Tooling | [Biome](https://biomejs.dev/) (lint + format), [pnpm](https://pnpm.io/) |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer
- [pnpm](https://pnpm.io/) (`corepack enable` provides it)

### Devcontainer (Recommended)

1. Install [Docker](https://www.docker.com/) and the Dev Containers extension for your editor
2. `git clone https://github.com/betterbagac/betterbagac.git`
3. Open the repository in your editor
4. Reopen in the devcontainer — dependencies install automatically and port `3000` is forwarded

### Manual Setup

```sh
git clone https://github.com/betterbagac/betterbagac.git
cd betterbagac
pnpm install
pnpm dev
```

The site is then available at <http://localhost:3000>.

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run Biome checks (lint + formatting) |
| `pnpm fix` | Run Biome and automatically apply safe fixes |

## Project Structure

```
betterbagac/
├── src/
│   ├── app/                  # Next.js App Router routes
│   │   ├── services/         # Service categories and detail pages
│   │   ├── budget/           # FY 2024 SRE summary and category-filterable DPWH projects table
│   │   ├── statistics/       # Population and competitiveness charts
│   │   ├── legislative/      # Ordinances, resolutions, frameworks
│   │   └── ...               # Government, news, FAQ, legal, sitemap pages
│   ├── components/           # React components
│   │   ├── home/             # Homepage sections (hero, stats, weather map)
│   │   ├── layout/           # Header, footer, info and hotline bars
│   │   ├── charts/           # Shared Chart.js wrappers
│   │   └── legislative/      # Legislative record components
│   ├── contexts/             # Custom LanguageContext provider
│   ├── data/                 # Static data, service content, finance, translations
│   ├── hooks/                # Custom hooks (search, live weather/currency)
│   └── types/                # Shared TypeScript types
├── public/
│   ├── assets/
│   │   ├── css/              # Base stylesheets and active theme.local.css
│   │   ├── images/           # Logos and banners
│   │   └── js/               # Legacy scripts used by ported pages
│   └── data/                 # Snapshot datasets (DPWH projects, competitive index)
├── next.config.js            # /transparency 308 redirect and legacy .html rewrites
├── biome.json                # Lint and format configuration
└── tsconfig.json
```

## Routes

| Route | Page |
| --- | --- |
| `/` | Homepage |
| `/services` | All services |
| `/services/[category]` | Service category (10 authored categories) |
| `/service-details/[slug]` | Individual service details (52 internal catalog entries: 18 authored, 34 partial) |
| `/government` | Local officials and offices |
| `/statistics` | Population, finance, and competitiveness data |
| `/budget` | FY 2024 SRE summary and DPWH projects table |
| `/legislative` | Ordinances and resolutions |
| `/legislative/ordinance-framework` | Ordinance framework |
| `/legislative/resolution-framework` | Resolution framework |
| `/news` | News and updates |
| `/faq` | Frequently asked questions |
| `/contact` | Contact information |
| `/accessibility` | Accessibility statement |
| `/privacy`, `/terms` | Legal pages |
| `/sitemap` | Compact page directory |
| `/sitemap-page` | Full HTML sitemap (offices, categories, external resources) |

`/transparency` issues a 308 redirect to `https://transparency.betterbagac.org/` in `next.config.js`. Ten legacy `/services/<category>.html` URLs (for example `/services/business.html`) are rewritten to their App Router equivalents through `next.config.js` rewrites — not redirects.

Known current dead links: `/news/<id>` from `/news` cards, `/government/officials` from `/sitemap-page`, and `/services/online` and `/services/government` from `/sitemap` (see `PROJECT.md`).

## Data Sources

- **Population and barangays** — Philippine Statistics Authority (PSA)
- **Competitiveness** — DTI Cities and Municipalities Competitiveness Index (CMCI)
- **Local officials, offices, and service details** — Municipality of Bagac (`bagac.gov.ph`)
- **Financial data** — Bureau of Local Government Finance (BLGF), FY 2024 Statement of Receipts and Expenditures (Final), retrieved 2026-11-09 (`src/data/finance.ts`)
- **Infrastructure projects** — DPWH Transparency Portal (`transparency.dpwh.gov.ph`), 118 rows as of 2026-10-25 (`src/data/dpwh-projects.json`)
- **Legislative records** — Sangguniang Bayan records and `ordinances.ph`, 2 verified records as of 2026-10-25 (`src/data/legislativeRecords.ts`)
- **Live weather** — Open-Meteo (`api.open-meteo.com`)
- **Live exchange rate** — Frankfurter (`api.frankfurter.dev`)
- **Map** — OpenStreetMap embed

Datasets live in `src/data/` and `public/data/` and should be updated there when new figures are published.

## Customising for another LGU

### What to change

| File | Purpose |
| --- | --- |
| `src/data/site.config.ts` | Municipality name, province, logos, contact details, outbound links, `themeColor`, `chartPalette`, version |
| `src/data/**` | Services, legislative records, finance data, translations, statistics |
| `public/data/**` | Snapshot datasets (DPWH projects, competitive index) |
| `public/assets/images/logo/` | Your own logo files |
| `public/assets/css/theme.local.css` | Active brand colour tokens and hero treatment overrides (loaded after base stylesheets) |

### Styling contract

Upstream `BetterSolano/bettersolano`'s `react-typescript` branch has been dormant since
2026-01-30, so there are no upstream fixes to lose. `public/assets/css/theme.local.css` is the
active Bagac brand layer loaded after the base stylesheets; put local palette and hero overrides
there and in `src/data/site.config.ts` (including `chartPalette`) rather than forking base
stylesheets. Legacy pre-rebrand values remaining in base stylesheets are documented in
`DESIGN.md`.

## Documentation

| Document | Purpose |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Agent conventions, research protocol, guardrails, and verification baseline |
| [PRODUCT.md](PRODUCT.md) | Product purpose, users, capabilities, constraints, evidence, and principles |
| [DESIGN.md](DESIGN.md) | Shipped design system: palette, typography, layout, components, and known drift |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Verified code/runtime architecture, routes, data sources, and boundaries |
| [PROJECT.md](PROJECT.md) | Working notes: decisions, upstream status, backlog, and stack plan |

## Contributing

1. Fork the repository and create a branch from `main`
2. Make your changes, running `pnpm lint` before committing
3. Open a pull request describing what changed and why

Please keep data changes sourced and cite the publishing agency in your pull request description.

If inside a devcontainer, you may have to set your name and email:
```sh
git config set user.name "<YOUR NAME>"
git config set user.email "<YOUR EMAIL>"
```

## Credits

Template adapted from [BetterSolano's React + TypeScript migration](https://github.com/BetterSolano/bettersolano/tree/react-typescript/react-app).
