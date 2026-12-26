# PROJECT.md

Working notes for this repository. Read this before making changes, alongside `AGENTS.md`
(agent operating rules), `PRODUCT.md` (product truth), `DESIGN.md` (design system), and
`ARCHITECTURE.md` (verified code/runtime architecture).

## What this is

`betterbagac.org` — a resident-facing portal for the Municipality of Bagac, Bataan: services
directory, budget/transparency, statistics, legislative records. Next.js 14 App Router,
TypeScript, React 18, pnpm.

It is **not an official government website**. See "Identity conflict" below.

## Two properties, two jobs

| Host | What it is | Repo |
| --- | --- | --- |
| `betterbagac.org` | Resident portal. The product. | this repo |
| `transparency.betterbagac.org` | The FY2027 budget record. | separate Vite/React deploy |

**Decision: do not merge them.** Two products, one brand.

- The record host is a **config-only fork** of `bettergovph/transparency-portal` (active upstream).
  Its only changed file is `portal.config.ts`. Uniformity with upstream is the feature.
  Update it by re-pulling upstream and restoring that one file. Do not add features there.
- The portal (this repo) is finished as its own product.

## Upstream status

Forked from `BetterSolano/bettersolano`, branch `react-typescript`, `react-app/`.

**That branch is dormant since 2026-01-30**, and the parent repo moved to a static HTML site.
There are no upstream updates to receive. Treat this as our own product — upstream is
inspiration only, not a sync target.

## The "own style" rule

Style lives in these layers, not in edits to template files:

- `src/data/site.config.ts` — name, title, contact, links, tokens, `chartPalette`
- `public/assets/css/theme.local.css` — active per-LGU Bagac brand layer loaded after the base
  stylesheets; "Coast leads, Las Casas supports"
- `src/data/i18n/` — all copy, both languages
- `src/data/services.json`, `serviceDetailsContent.ts`, `categoriesContent.ts`, `legislativeRecords.ts` — content

That layer is what makes the code replaceable. Keep template components generic.

## Completed milestones

- Nav: "Transparency" is a dropdown → *Budget overview* (`/budget`) + *Public record ↗* (subdomain)
- Footer: public record link under Resources
- `/transparency` → 308 redirect to the subdomain (`next.config.js`)
- Service routes: all 57 catalog entries resolve (52 internal, 5 Filipizen), external results
  open in a new tab, `/services/...` links verified; 18 matched authored detail pages and 34
  partial catalog-backed pages
- Config/i18n keys added; build passes; no new lint errors beyond the recorded baseline
- **FY 2023/2024 mismatch resolved (2026-11-09):** `/budget` and `/statistics` both read
  `src/data/finance.ts` (FY 2024 BLGF Statement of Receipts and Expenditures, final;
  retrieved 2026-11-09), so the old 2023 copy/2024 cards mismatch is gone

## Priority backlog

### P0 — service routes (done)

Every service now has a destination. Nothing under `/services` links to a `.html` path.

- All 52 internal entries in `services.json` point at `/service-details/<slug>`. The 5 remaining
  absolute URLs are Filipizen billing pages and are intentional external links; the search
  dropdown opens those in a new tab instead of pushing them as an app route.
- `/service-details/[slug]` resolves from `serviceDetailsContent.ts` first. That file holds 21
  authored entries: **18 match catalog slugs** and **3 are orphaned duplicate entries** not
  referenced by the catalog (`mswdo`, `municipal-civil-registrar`, `municipal-general-services`).
  The 34 catalog services with no matched authored content are assembled by
  `buildServiceDetail()` in `src/data/services.ts`, which sets `isPartial` so the page shows a
  "still documenting" notice and hides the empty process/requirements sections rather than
  showing blanks.
- Only fields we actually hold are shown on those pages: fee, processing time, office, and the
  municipal trunkline. Office hours and street location are omitted instead of guessed.
- Localization: the notice, stat labels, and sidebar are i18n'd; category labels come from
  `categoriesFil.ts`. Service titles and descriptions are still English for the 29 catalog entries
  whose title has no Filipino copy in `categoriesFil.ts`.

Remaining content work (not a routing bug): write steps and requirements for the 34
catalog-backed services, and add Filipino copy for the service titles/descriptions that lack it.

**Known shipped dead links (open, outside the 57 service routes):**

- `/news/<id>` — `/news` cards link to `/news/${item.id}`, but no `/news/[id]` route exists.
- `/government/officials` — linked from `/sitemap-page`, but only `/government` exists.
- `/services/online` and `/services/government` — `/sitemap` renders every `serviceCategories`
  entry, but `categoriesContent` (and therefore `/services/[category]`) covers only 10 of the 12
  categories.

### P1 — discoverability

- No `robots.txt` and no `sitemap.xml` on either host. `src/app/sitemap/` and
  `src/app/sitemap-page/` are human-readable pages, not metadata routes. Add
  `app/robots.ts` and `app/sitemap.ts`.
- On the record host every path returns `200 text/html` (SPA rewrite), so crawlers see exactly one
  page. That is upstream's behavior; decide whether to accept it.

### P2 — accuracy

- **Content is a snapshot.** News is hardcoded in `src/app/news/page.tsx` and duplicated on the
  homepage. Either drive both from one data file or make the date visible so staleness is honest.
- **Homepage live widgets hide failure states.** Weather (Open-Meteo) and USD→PHP (Frankfurter)
  fetch through TanStack Query, but static fallbacks render while loading and on error, masking
  loading/error states. Expose those states instead of showing fallback values as current.
- **Fiscal year mismatch (resolved 2026-11-09):** both `/budget` and `/statistics` read
  `src/data/finance.ts` for FY 2024 SRE figures. Keep one source of truth; do not reintroduce
  hardcoded fiscal-year labels.
- **Identity conflict (resolved 2026-11-08):** the title was `… | Official Portal` while
  `README.md` says "not an official website". The title, tagline, hero, footer, contact page and
  accessibility page now state that BetterBagac is an independent, volunteer-run project, and
  LGU channels are attributed to the Municipality. Keep it that way: no copy may imply the site
  is an LGU office.
- **Two project counts.** `/budget` lists 118 DPWH contract rows
  (`src/data/dpwh-projects.json`); the public record reports FY2027 appropriations. Both are
  correct and they are not the same thing — add one sentence on each page saying which is which.

### P3 — maintenance

- **Biome baseline:** `pnpm lint` currently reports **12 errors and 10 warnings** across 81 files
  (checked 2026-12-26), including `noArrayIndexKey` and `useSemanticElements`. Do not introduce
  new errors or warnings; clear the baseline separately.

## Stack plan

**TanStack Start** is the target (stable, Vite, matches the rest of the stack). Migrate it *as part
of* the 57-page service rewrite — not as a standalone port. A separate port would spend the effort
and still leave the dead links. Keep pnpm.

## Commands

```sh
pnpm install
pnpm dev       # http://localhost:3000
pnpm build
pnpm lint      # Biome (lint + format check)
pnpm fix       # Biome autofix
```

Node 20+, pnpm via `corepack enable`.
