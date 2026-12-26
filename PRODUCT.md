# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two co-primary audiences, both residents-first:

1. **Residents with a task.** Someone who needs one specific thing from the Municipality of
   Bagac, Bataan — a business permit, a real-property tax bill, a certificate, the office that
   handles a concern. They arrive mid-task, often on a phone, and want the destination or the
   answer without phoning the municipal hall.
2. **Residents and outsiders checking public money.** Residents, students, journalists, and CSOs
   following DPWH contracts, the budget, statistics, and legislative records. They arrive
   skeptical and want to trace a figure back to a document or a published source.

Filipino speakers are served throughout; the interface and copy are bilingual at build time
(English at `/`, Filipino at `/fil/...`), not English-first with a translation bolt-on.

## Product Purpose

BetterBagac.org compiles the services, budgets, statistics, and public records of the
Municipality of Bagac, Bataan into one resident-facing, statically built portal.

It exists because that material is scattered across the LGU's own site, national agencies
(DPWH, PSA, BLGF, DTI-CMCI), and third-party billing portals, and is published for compliance
rather than for a resident trying to use it.

Success means a resident reaches the right page for their task without calling the hall, and a
figure on the site can be traced to a named source that says how current it is — inline, via a
shared provenance popover, and publicly through `/data-sources`.

## Positioning

Two claims a neighboring product could not truthfully copy:

- **One indexed, traceable civic record.** Services, DPWH contract rows, population and
  competitiveness statistics, legislative records, and history are findable and comparable in a
  single place, each carrying an inline `<CivicFact>` provenance stamp and a public
  `/data-sources` ledger.
- **Plain language in both languages.** The LGU publishes for compliance; BetterBagac explains
  the same material so a resident can act on it, in English and Filipino, on static pages that
  ship zero JavaScript on reading routes.

## Operating Context

- **Two hosts, one brand, two products.** `betterbagac.org` is this portal.
  `transparency.betterbagac.org` is a separate deployment (a config-only fork of
  `bettergovph/transparency-portal`) carrying the FY2027 budget record. They are deliberately
  not merged; this repo links to the record host via a permanent `/transparency` redirect
  rather than absorbing it.
- **Volunteer-run**, maintained outside LGU employment, on personal time, at ₱0 hosting cost.
- **Snapshot content with visible provenance.** Data and news are static files in
  `src/site/content/` (Astro Content Collections) updated by hand and validated at build time
  with Zod. Anything shown can be stale, so retrieval dates and source tiers must be visible.
- **Billing happens elsewhere.** Five business/tax billing services are absolute Filipizen URLs
  that must open in a new tab; the portal never transacts or holds payments.
- **Local work follows `pnpm dev`** (Astro on `http://localhost:4321`); `pnpm build`,
  `pnpm test`, and `pnpm lint` are the gates. `AGENTS.md` holds agent operating rules,
  `.agents/skills/astro-plaza-conventions/SKILL.md` the implementation conventions,
  `ARCHITECTURE.md` the verified architecture, and `PROJECT.md` the decisions and backlog.

## Capabilities and Constraints

**Confirmed capabilities**

- **Unified service directory:** 10 canonical categories and 80 unified services — 19 full
  authored guides and 61 partial entries, including 5 external Filipizen billing services
  assigned to `business` and `tax-payments` and opened in a new tab. Legacy `/service-details`
  routes cover the 75 internal services; zero orphaned slugs and zero `.html` routes remain.
- **Static bilingual routes:** English at `/`, `/services`, `/services/[category]`,
  `/service-details/[slug]`, `/government`, `/statistics`, `/budget`, `/legislative`, news,
  legal, `/data-sources`, `/sitemap`, and FAQ/contact — each mirrored under `/fil/...` with
  localized `<html lang>`, title, canonical, and `hreflang` alternates plus a tiny `?lang=fil`
  compatibility bridge.
- **Dual-language search:** build-time search index over English and Filipino titles,
  descriptions, offices, categories, and keywords, surfaced through the keyboard-accessible
  `SearchModal` island (Filipino queries such as `"sertipiko"` and `"amilyar"` match directly).
- **Inline provenance and Wikipedia-style contribution links:** every verifiable fact uses a
  `<CivicFact>` inline stamp that delegates to one shared `CivicFactPopover` island with source
  tier, retrieval date, original source link, copy citation, edit-source, view-history, report-
  issue GitHub URLs, and `volunteer@betterbagac.org` email fallback.
- **Public `/data-sources` ledger (`/data-sources` and `/fil/data-sources`):** auto-generated
  from all 9 Content Collections' provenance metadata, showing record counts, source tiers,
  verification state, latest retrieval dates, the Discover → Stage → Human Check → Publish
  methodology, and direct GitHub history links.
- **Budget page:** FY 2024 Statement of Receipts and Expenditures (SRE) summary metrics from
  the `finance` collection and a category-filterable, text-searchable 118-row DPWH projects
  table (`DPWHTable` island) with filter tabs, tabular peso figures, per-row provenance, and
  "Load more" pagination.
- **Statistics:** population trends, barangay distribution, poverty estimates, FY 2024 finance
  summary, and CMCI 2016–2024 pillar scores read from the `statistics` collection, with
  Chart.js charts confined to the `StatsCharts` island.
- **Honest live widgets:** `LiveStatusBar` fetches Open-Meteo weather and Frankfurter USD→PHP
  rates with explicit `Loading…`, timestamped `Live`, and `Unavailable` + `Retry` states — no
  silent static fallbacks. Homepage map is an OpenStreetMap embed iframe.
- **Legislative records:** verified ordinances and resolutions from the `legislative`
  collection, plus ordinance and resolution framework pages with honest empty states.
- **News:** single `news` collection driving homepage teasers and `/news` cards; detail pages
  `/news/[slug]` exist only when full body copy is present, avoiding dead links.
- **History and local folklore:** `history` collection with timeline entries and the bilingual
  *Lumbak + Tagak* / *Bakaw* `OriginCard`, explicitly stamped as local folklore / oral history.
- **Supporting pages:** government officials, offices, and 14 barangays; FAQ; contact;
  accessibility; privacy; terms; human-readable sitemap; and localized 404 (EN and FIL).
- **Zero-JS reading pages:** static Astro `.astro` routes for legal, sitemap, 404,
  government, and data-sources pages contain zero `<astro-island>` tags and no chart/table
  bundles.

**Constraints**

- No invented content. Missing facts are omitted; a page shows less rather than guessing at
  fees, office hours, steps, or counts. Unsourced migrated records use
  `sourceTier: "unverified-legacy"` and display *"Source pending verification"*.
- Every published record names its source tier and how current it is; newer tiers require
  `retrievedAt` validated by Zod.
- Service routes are internal `/service-details/<slug>` paths or the five absolute Filipizen
  URLs. Never a `.html` path. Legacy `.html` category URLs permanently redirect (`308`).
- **License contract:** source code is **MIT**; compiled civic content and data are **Public
  Domain (CC0 1.0)**; third-party agency PDFs and marks retain their owners' rights.
- Branding, copy, tokens, motifs, and content live only in `src/site/`; `src/core/` stays
  municipality-agnostic and swappable.
- **Stack:** Astro 5 (`output: "static"`), TypeScript 5 strict, Tailwind CSS v4 (`@tailwindcss/vite`),
  React 18 with selective local shadcn/ui primitive style, Chart.js + `react-chartjs-2`,
  `lucide-react`, self-hosted `@fontsource` fonts (Newsreader, IBM Plex Sans, IBM Plex Mono),
  Vitest, Biome, pnpm, Node 20+, Vercel (`vercel.json`) + Cloudflare (`public/_redirects`).
- **No analytics, no tracking, no accounts, no backend database, no server functions.**

**Open or undecided / next roadmap**

- **Phase 2 — local dev-only `/_review` staging workbench:** a dev-guarded Astro workbench
  (excluded from production `dist/`) that reads candidate records from
  `src/site/content/_staging/`, shows target path, source tier, source URL, excerpt, retrieval
  date, and a current-vs-proposed schema-validated inline diff/editor, and lets a human
  approve/write or reject candidates before committing a clean `git diff`. Planned immediately
  after Phase 1 cutover; not implemented on this branch.
- **Incremental provenance backfilling:** migrate `unverified-legacy` services, statistics,
  government, news, and history records to primary/official sources over time via research and
  human review; partial services (61) gain authored steps and requirements only as verified
  sources are found. Missing Filipino copy is filled through the Filipizen/GitHub contribution
  flow, never fabricated.
- **Cutover:** verify desktop/mobile visual and route parity on `feat/astro-plaza-baldosa`
  before replacing `main` on Vercel.

## Brand Commitments

- **Name:** BetterBagac / "Better Bagac". Domain `betterbagac.org`.
- **Voice:** an independent, volunteer-run project speaking as a third party. It is **not** an
  official website of the Municipality of Bagac, and no copy may imply that it is an LGU office.
- **Attribution rule:** LGU phone numbers, email, and office hours in
  `src/site/municipality.config.ts` are channels *published by the LGU* and reproduced for
  residents — always attributed to the Municipality, never described as the project's own. The
  project's inbox is `volunteer@betterbagac.org`.
- **License:** code MIT; civic content and compiled data Public Domain (CC0 1.0).
- **Design identity:** Plaza & Baldosa — the Las Casas Heritage Civic Reading Room (see
  `DESIGN.md`), with self-hosted Newsreader, IBM Plex Sans, and IBM Plex Mono.
- **Assets:** self-hosted logo and white variants, favicon, and warm Plaza & Baldosa Open Graph
  banner under `public/assets/images/`.

## Evidence on Hand

Real material future work must use rather than replace with invented content:

- `src/site/content/services/` — 80 YAML records: 19 full authored guides, 61 partial entries
  (including 5 external Filipizen billing URLs in `business` and `tax-payments`), each with
  provenance.
- `src/site/content/categories/` — 10 bilingual canonical categories.
- `src/site/content/finance/fy2024.yaml` — BLGF FY 2024 Statement of Receipts and Expenditures
  (final), `sourceTier: primary-official`, retrieved **2026-11-09**; shared by `/budget`,
  `/statistics`, and homepage ledger.
- `src/site/content/dpwh/projects.json` — 118 DPWH contract rows
  (`92 completed / 5 ongoing / 21 for procurement`) with primary-official provenance.
- `src/site/content/legislative/` — 2 verified ordinances as of **2026-10-25**, each with a
  named source and URL.
- `src/site/content/statistics/bagac.yaml` — population, 14 barangays, poverty estimates, and
  CMCI 2016–2024 pillar scores.
- `src/site/content/government/bagac.yaml` — municipal officials, offices, and 14 barangays.
- `src/site/content/news/` — 5 summary-only news items from the legacy portal (no body pages
  fabricated).
- `src/site/content/history/bagac.yaml` — 7 timeline entries plus bilingual *Lumbak + Tagak* /
  *Bakaw* `originCard` tagged `folklore-historical`.
- `src/site/municipality.config.ts` — LGU identity, channels, links, repo metadata, license,
  chart palette, and geo coordinates.

**Absences that must stay absent until real material exists:** verified steps and requirements
for the 61 partial services; Filipino copy for services where only English exists (rendered
honestly as a translation-missing fallback); no testimonials, partner quotes, user counts, or
press coverage exist. Do not fabricate any of these, and do not imply traffic, adoption, or
endorsement figures.

## Product Principles

1. **Accuracy outranks completeness.** A shorter honest page beats a fuller guessed one. Omit,
   flag as partial, or link out — never fill a gap with a plausible value.
2. **Traceability is the product.** Any claim about money, records, or officials should lead back
   to a named source, a source tier, and a date. Currency is part of the claim.
3. **Design for the task, not the taxonomy.** A resident arrives knowing their errand, not our
   category tree. Navigation must reward "I need a business permit" over "I want the services
   index."
4. **Two languages, equally.** Filipino is a first-class static route and interface language,
   not a client-side fallback. Shipping English-only copy is a defect unless honestly marked
   partial / translation-missing.
5. **Open civic contribution.** Every fact and page exposes GitHub-native edit, history, and
   issue-report paths plus an email fallback, so residents can correct the record without a
   GitHub account.
6. **Separate the brand from the LGU.** Independence is the reason the project can be useful;
   every attribution decision protects it.

## Accessibility & Inclusion

- `/accessibility` frames accessibility honestly as **working toward WCAG 2.1 Level AA** with
  known limitations, not as a completed conformance audit. No unverified "Conformant" badge is
  displayed.
- Implemented commitments: skip link, semantic landmarks, keyboard-navigable search dialog,
  accessible FAQ accordion buttons, Escape dismissal and focus handling in the shared
  provenance popover, visible 2px focus rings, text resizing, color contrast on the Plaza &
  Baldosa palette, and responsive layouts sized for longer Filipino strings.
- Known limitations stated there and preserved honestly: third-party PDFs may not be
  accessible, the OpenStreetMap embed is external, and external services (Filipizen, national
  agency portals) are outside the project's control. Alternative access is offered through
  `volunteer@betterbagac.org`.
- New work must not weaken these commitments, and must not upgrade the conformance claim
  without verification or an audit.
