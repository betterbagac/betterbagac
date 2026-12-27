# PROJECT.md

Working notes for this repository. Read this before making changes, alongside
`AGENTS.md` (agent operating rules), `.agents/skills/astro-plaza-conventions/SKILL.md`
(implementation conventions), `PRODUCT.md` (product truth), `DESIGN.md` (design system), and
`ARCHITECTURE.md` (verified code/runtime architecture).

## What this is

`betterbagac.org` — a resident-facing portal for the Municipality of Bagac, Bataan: services
directory, budget/transparency, statistics, legislative records, news, government, and a public
provenance ledger. Astro 5 static output, Tailwind CSS v4, TypeScript strict, selective React
18 + shadcn/ui islands, pnpm.

It is **not an official government website**. See "Two properties, two jobs" and the trust
guardrails below.

## Current status — Phase 1 complete on branch

**Branch:** `feat/astro-plaza-baldosa` (based on `main`). The Phase 1 Astro 5 + Plaza &
Baldosa rewrite is **complete on this branch** and ready for final parent-session diff/visual
verification and cutover. `main` stays on the legacy Next.js deployment until that verification
passes.

What shipped in Phase 1:

- **Astro 5 static rewrite** (`output: "static"`) with Tailwind CSS v4 (`@tailwindcss/vite`),
  self-hosted `@fontsource` typography, `@astrojs/sitemap`, and Vercel parity.
- **Modular `src/core/` + `src/site/` template boundary**, enforced by
  `tests/core/modularity-isolation.test.ts`: `src/core/` is municipality-agnostic; all Bagac
  identity, tokens, motifs, slots, assets, and content live in `src/site/`.
- **Unified Zod-validated Content Collections** in `src/site/content/` across 9 collections:
  10 canonical categories, 80 services (19 full + 61 partial including 5 external Filipizen),
  FY 2024 BLGF finance, 118 DPWH contract rows, statistics + CMCI, 2 verified ordinances,
  5 summary-only news items, government officials/offices/14 barangays, and history with the
  *Lumbak + Tagak* / *Bakaw* `originCard`. Legacy catalog drift and 3 orphan slugs are retired.
- **True static bilingual routes:** English at `/`, mirrored Filipino at `/fil/...` including
  localized 404 and `?lang=fil` bridge (`portal-lang` localStorage); dual-language build-time
  search index; legal/accessibility English bodies with Filipino notice.
- **Plaza & Baldosa design system:** Lime Plaster/Piedra Stone/Warm Paper palette, Narra ink,
  Baldosa Terracotta + Aged Brass accents, Inter Variable + IBM Plex Mono,
  3px/2px/50% radii, zero resting shadows, 4px terracotta cornice, Capiz search frame,
  geometric Baldosa motif divider, and OriginCard.
- **Selective React islands:** `SearchModal`, `LiveStatusBar` (honest Loading/Live/Unavailable +
  Retry), `DPWHTable`, `StatsCharts`, `ServiceFaqAccordion`, and one shared `CivicFactPopover`.
  Static reading pages (terms, privacy, accessibility, sitemap, 404) ship zero islands; legal
  and data-sources pages stay free of heavy chart/table bundles.
- **Inline `<CivicFact>` provenance** plus Wikipedia-style GitHub Edit/History/Issue links,
  three GitHub Issue Forms, and the public `/data-sources` & `/fil/data-sources` provenance
  ledger.
- **Resolved trust guardrails:** source code MIT / civic content CC0 1.0; zero analytics
  (privacy page corrected); accessibility framed honestly as *working toward WCAG 2.1 Level AA*;
  author metadata `BetterBagac Volunteers`.
- **Verification gates:** 11 Vitest files / 99 tests including post-build `dist/` audit; Biome
  0 errors / 0 warnings; `astro check && astro build` green at 204 HTML pages.

## Two properties, two jobs

| Host | What it is | Repo |
| --- | --- | --- |
| `betterbagac.org` | Resident portal (this Astro static build). The product. | this repo |
| `transparency.betterbagac.org` | The FY2027 budget record. | separate Vite/React deploy |

**Decision: do not merge them.** Two products, one brand.

- The record host is a **config-only fork** of `bettergovph/transparency-portal` (active
  upstream). Its only changed file is `portal.config.ts`. Uniformity with upstream is the
  feature. Update it by re-pulling upstream and restoring that one file. Do not add features
  there.
- The portal (this repo) links out via `/transparency` (`308` to
  `https://transparency.betterbagac.org/`) and navigation links; it never absorbs or merges the
  record host.
- `/budget` notes the distinction between 118 DPWH contract rows and the FY 2027 appropriations
  on the record host.

## Upstream status

Forked originally from `BetterSolano/bettersolano`, branch `react-typescript`, `react-app/`.

**That branch is dormant since 2026-01-30**, and the parent repo moved to a static HTML site.
There are no upstream updates to receive. Treat this as our own product — upstream is
inspiration only, not a sync target.

## The "own style" rule

Municipality expression lives in these layers, not in edits to `src/core/`:

- `src/site/municipality.config.ts` — name, identity, LGU channels, links, repo, license,
  geo, `chartPalette`
- `src/site/theme.css` — semantic color, radius, and font tokens mapped into Tailwind v4 and
  shadcn variables
- `src/site/motifs/` — `HeaderCornice`, `SearchFrame`, `MotifDivider`, `OriginCard`
- `src/site/slots/` — optional React island slots (`HeroCounterSlot`, `SidebarSlot`; `null`
  for Bagac)
- `src/site/assets/` — logos, favicon, social banner
- `src/site/content/` — all Zod-validated Content Collections
- `src/core/i18n/chrome.ts` — generic EN/FIL chrome copy (no municipality literals)

Swapping `src/site/` re-skins and re-populates the whole portal without editing `src/core/`.
That layer is what makes the engine replaceable. Keep `src/core/` generic and municipality-free.

## Priority backlog (next work)

### P0 — Phase 2: local dev-only `/_review` staging workbench (implemented)

Implemented on `feat/phase2-review-workbench` as a dev-only Astro integration
(`src/core/review/integration.ts`, registered in `astro.config.mjs`) that is a complete no-op
outside `astro dev` and emits zero `/_review` files into production `dist/`.

- **Staging envelope format (`src/site/content/_staging/*.{yaml,yml,json}`):** each candidate
  envelope validates against `StagedCandidateEnvelopeSchema` (`src/core/review/staging-schema.ts`)
  with `target` (relative path under one of the 9 collections), `payload` (record object),
  optional `provenance` (required on the envelope when `payload.provenance` is absent or invalid),
  and optional `notes`, `stagedBy`, and `stagedAt`.
- **Loopback guard:** `createReviewApiMiddleware` (`src/core/review/api-middleware.ts`) restricts
  `/_review` and `/_review/api/*` to loopback socket addresses (`127.0.0.1`, `::1`,
  `::ffff:127.0.0.1`) with loopback `Host` and `Origin` headers. Set `REVIEW_ALLOW_LAN=1` only
  when intentionally reviewing over a trusted local network.
- **Workbench UI (`/_review`):** `ReviewPage.astro` + `ReviewWorkbench.tsx` display the staged
  queue, collection/text filters, provenance metadata (target path, `New`/`Update`, source tier,
  source URL, excerpt, retrieval date, notes), side-by-side/unified current-vs-proposed diff, and
  a schema-validated whole-file inline editor (300ms debounced `POST /_review/api/validate`).
- **Approve & Write / Reject:** **Approve & Write** (`POST /_review/api/approve`) validates the
  payload against the target collection's Zod schema, atomically writes canonical YAML/JSON to
  `src/site/content/<target>`, and deletes the staged file — leaving a clean `git diff` for
  maintainer review and commit. **Reject** (`POST /_review/api/reject`) confirms via dialog and
  deletes the staged file without touching production content.

### P1 — Incremental provenance backfilling & content completion

- Research and replace `unverified-legacy` provenance with primary/official sources across
  services, statistics, government, news, and history records (each change human-reviewed with
  source URL, excerpt, retrieval date, and tier).
- Write verified steps, requirements, fees, and FAQs for the 61 partial services; never invent
  missing fields — keep `isPartial: true` until a real source exists.
- Fill missing Filipino titles/descriptions/body copy through the GitHub translation issue flow
  as verified translations are contributed; keep the translation-missing fallback honest until
  then.
- Optionally add full `body` copy to selected news items to enable `/news/[slug]` pages.

### P2 — Discoverability & polish

- Keep `@astrojs/sitemap` output, `public/robots.txt`, and per-page `hreflang` metadata in sync
  with any new route.
- Verify `pnpm preview` desktop/mobile rendering and keyboard popover behavior before cutover.
- Consider adding CI workflow running `pnpm build && pnpm test && pnpm lint` on PRs.
- Decide whether the record host (`transparency.betterbagac.org`) SPA rewrite behavior needs
  changes; that is upstream-owned and separate from this repo.

## Stack plan

**Astro 5 + Tailwind v4 + selective React islands** is the shipped stack for the portal.
The earlier TanStack Start migration idea is superseded and retired. Phase 2 adds only the
local dev-only `/_review` workbench on the same Astro stack; no backend, database, auth, or
analytics runtime is introduced. Keep pnpm and Node 20+.

## Commands

```sh
pnpm install
pnpm dev       # Astro dev server at http://localhost:4321
pnpm build     # astro check && astro build → dist/
pnpm preview   # preview production build
pnpm test      # Vitest (includes dist/ audit after a build)
pnpm lint      # Biome (lint + format, 0 errors / 0 warnings)
pnpm fix       # Biome autofix
```

Node 20+, pnpm via `corepack enable`. Run `ASTRO_TELEMETRY_DISABLED=1 pnpm build && pnpm test &&
pnpm lint` before finishing.
