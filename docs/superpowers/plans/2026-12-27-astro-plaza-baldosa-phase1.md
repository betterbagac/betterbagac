# BetterBagac Astro Rewrite & Plaza & Baldosa (Phase 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans (with `delegate-dsh` per `AGENTS.md` for delegated implementation/review tasks, keeping planning, browser verification, and final `git diff`/build gates in the parent session) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver a complete, production-ready, 100% static Astro 5 rewrite of `betterbagac.org` on a feature branch featuring the swappable `src/core/` + `src/site/` modular municipality template, Bagac's **Plaza & Baldosa** design system, unified Zod-validated Content Collections, true static `/` + `/fil/` bilingual routes, inline `<CivicFact>` provenance with Wikipedia-style GitHub contribution links, and a public `/data-sources` page — deployed cleanly on Vercel with full URL parity. *(Phase 2 — the local dev-only `/_review` staging workbench — will be planned separately immediately after Phase 1 cutover.)*

**Architecture:** Clean two-layer Astro 5 static build (`output: 'static'`) where `src/core/` holds 100% municipality-agnostic layouts, 0-KB-JS reading components, Zod schemas, i18n chrome, and selective React + shadcn/ui islands, while `src/site/` holds all municipality-specific configuration, semantic CSS tokens (`theme.css`), static `.astro` motifs, optional React island slots, assets, and Content Collections. Tailwind CSS v4 and shadcn/ui both bind directly to `src/site/theme.css` variables so swapping `src/site/` re-skins the entire portal without touching `src/core/`.

**Tech Stack:** Astro 5, TypeScript 5 (strict), Tailwind CSS v4, `@astrojs/react`, React 18, selective shadcn/ui primitives, `@astrojs/sitemap`, Chart.js, `lucide-react`, `@fontsource-variable/newsreader`, `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono`, Vitest, Biome, pnpm, Node 20+, Vercel (`vercel.json`).

**Spec:** `docs/superpowers/specs/2026-12-27-astro-plaza-baldosa-design.md`

## Global Constraints

- Execute all work on a dedicated feature branch (e.g., `feat/astro-plaza-baldosa`) or isolated git worktree; never modify Next.js `main` until parity is verified.
- Package manager & runtime: `pnpm` only, Node 20+, TypeScript strict mode, Biome zero errors and zero warnings (`pnpm lint`).
- Output: 100% static Astro build (`output: 'static'`) deployed on Vercel; no backend server functions, no database, no auth, no analytics.
- Two-host boundary: `betterbagac.org` links out to `transparency.betterbagac.org` (`/transparency` → 308 redirect in `vercel.json`); never merge or absorb the transparency portal.
- License contract: Source code is **MIT**; compiled civic content/data is **Public Domain (CC0 1.0)** (noting third-party agency PDFs/marks retain original owners' rights).
- Voice & trust guardrails: Independent volunteer-run portal (never official LGU); project inbox `volunteer@betterbagac.org`; author metadata `"BetterBagac Volunteers"` from `municipality.config.ts`; `/privacy` has no Google Analytics claim; `/accessibility` frames conformance honestly as *working toward WCAG 2.1 Level AA*.
- Strict accuracy: Never invent steps, fees, office hours, counts, sources, or Filipino translations. Unsourced migrated legacy records use `sourceTier: "unverified-legacy"`.
- Typography: `Newsreader` (headings, no second serif) + `IBM Plex Sans` (`tabular-nums` for figures/tables) + `IBM Plex Mono` (IDs, fiscal years, dates, provenance stamps only), self-hosted via `@fontsource`.
- Plaza & Baldosa tokens: `#F6F1E7` ground, `#EAE0CE` stone band, `#FCF9F2` card surface, `#2B1D14` Narra ink, `#5E4B3C` muted, `#D6C6AC` hairline, `#9A3D24` Baldosa terracotta (`#7A2E1A` hover), `#B08D4F` brass, `#1F5E48` verified, `#8A4610` ongoing/partial, `#B82924` emergency/error; corners `3px` container / `2px` controls & stamps / `50%` circles; zero resting card shadows; no scroll-hiding reveal animations.
- Zero-JS reading pages: Use React + shadcn/ui strictly inside interactive islands (`SearchModal`, `DPWHTable`, `StatsCharts`, `LiveStatusBar`, `CivicFactPopover`, `ServiceFaqAccordion`); all other pages/components stay 0-KB-JS `.astro`.
- Modularity rule: `src/core/` must never contain hardcoded `"Bagac"` copy or Bagac hex literals; all municipality specifics come from `src/site/`.

## Review Focus

1. **Legacy `?lang=fil` bookmarks & Filipino search queries:** Visiting `/service-details/birth-certificate?lang=fil` must redirect cleanly to `/fil/service-details/birth-certificate`, and searching Filipino terms (e.g., `"sertipiko"`, `"negosyo"`, `"amilyar"`) must match services in `SearchModal` (pinned in Task 4 & Task 7 tests).
2. **Untranslated `/fil/` fallback & external Filipizen links:** Any `/fil/service-details/<slug>` lacking Filipino copy must render localized chrome + English body fallback cleanly without undefined strings, and external Filipizen items must open with `target="_blank" rel="noopener noreferrer"` and never generate internal `/service-details/` dead links (pinned in Task 3 & Task 8 tests).
3. **API failures on Open-Meteo & Frankfurter:** Network errors, timeouts, or 500s on live weather/currency fetches must display explicit `Unavailable` + `Retry` states and never silently render `29°C` or `₱64` (pinned in Task 7 tests).
4. **Touch/keyboard accessibility & stale-state safety in `<CivicFactPopover>` and `ServiceFaqAccordion`:** Keyboard focus/Enter/Space and mobile tap must open/close popovers and FAQs cleanly, Escape must dismiss popovers, and moving rapidly between two `<CivicFact>` triggers must never display the prior item's provenance or GitHub URLs (pinned in Task 6 & Task 7 tests).
5. **Multi-LGU isolation & zero-JS page hygiene:** A static audit test must fail if `src/core/` references `"Bagac"` or `#9A3D24` directly, and a post-build check on `dist/` must fail if pure reading pages (e.g., `/terms`, `/government`, `/data-sources`) bundle Chart.js or DPWH table JS, or if any internal `<a href>` 404s (pinned in Task 5 & Task 10 tests).

---

## File Map (Phase 1 Target Layout)

- Root config: `astro.config.mjs`, `vercel.json`, `package.json`, `tsconfig.json`, `biome.json`, `vitest.config.ts`, `components.json`, `public/robots.txt`, `.github/ISSUE_TEMPLATE/{data-correction,missing-service-info,filipino-translation}.yml`
- `src/core/schemas/`: `provenance.ts`, `municipality.ts`, `collections.ts`, `index.ts`
- `src/core/i18n/`: `chrome.ts`, `routes.ts`
- `src/core/lib/`: `github.ts`, `search.ts`, `services.ts`, `provenance.ts`
- `src/core/layouts/`: `BaseLayout.astro`, `PageShell.astro`
- `src/core/components/`: `HotlineBar.astro`, `Header.astro`, `Footer.astro`, `CivicFact.astro`, `WikiActionBar.astro`, `ServiceCard.astro`, `TenDoorsGrid.astro`, `HistoryTimeline.astro`, `LegislativeList.astro`, `DataSourcesTable.astro`
- `src/core/islands/`: `ui/` (selective shadcn primitives), `CivicFactPopover.tsx`, `SearchModal.tsx`, `DPWHTable.tsx`, `StatsCharts.tsx`, `LiveStatusBar.tsx`, `ServiceFaqAccordion.tsx`
- `src/site/`: `municipality.config.ts`, `theme.css`, `assets/`, `motifs/{index.ts,HeaderCornice.astro,SearchFrame.astro,MotifDivider.astro,OriginCard.astro}`, `slots/index.ts`, `content/{categories,services,finance,dpwh,statistics,legislative,news,government,history}/`
- `src/pages/`: EN pages (`index.astro`, `services/...`, `service-details/[slug].astro`, `budget.astro`, `statistics.astro`, `government.astro`, `legislative/...`, `news/index.astro`, `news/[slug].astro`, `faq.astro`, `contact.astro`, `data-sources.astro`, `accessibility.astro`, `privacy.astro`, `terms.astro`, `sitemap.astro`, `404.astro`) + mirrored `src/pages/fil/...` wrappers delegating to shared page components in `src/core/pages/`
- `tests/`: unit, schema, isolation, island, and post-build `dist/` link/bundle tests

---

### Task 1: Astro 5 + Tailwind v4 + React + Biome + Vitest Scaffold & Vercel Parity

**Files:**
- Create: `astro.config.mjs`, `vercel.json`, `public/_redirects`, `vitest.config.ts`, `public/robots.txt`, `.agents/skills/astro-plaza-conventions/SKILL.md`, `src/styles/global.css`, `src/pages/index.astro` (smoke page)
- Modify: `package.json`, `tsconfig.json`, `biome.json`
- Test: `tests/config/redirects.test.ts`

**Interfaces:**
- Consumes: Clean branch `feat/astro-plaza-baldosa` branched from `main` (preserving legacy `src/data/*` in git history `git show main:...` until Task 3 migration completes).
- Produces: Working `pnpm dev`, `pnpm build`, `pnpm lint`, `pnpm test`, `@/` path alias → `src/`, `@core/*` → `src/core/*`, `@site/*` → `src/site/*`, `.agents/skills/astro-plaza-conventions/SKILL.md`, and verified `vercel.json` + Cloudflare `public/_redirects` parity.

- [ ] **Step 1: Create feature branch and preserve legacy data for migration**

Run: `git checkout -b feat/astro-plaza-baldosa`
Verify current working tree is clean (`git status -sb`), and keep legacy `src/data/` and `src/app/` referenceable via git (`git show main:src/data/...`) before replacing Next.js tooling.

- [ ] **Step 2: Write the failing dual-host routing parity test (`vercel.json` + Cloudflare `public/_redirects`)**

Create `tests/config/redirects.test.ts`:
```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const LEGACY_CATEGORIES = [
  "certificates", "business", "tax-payments", "social-services", "health",
  "agriculture", "infrastructure", "education", "public-safety", "environment",
];

describe("dual-host routing parity (Vercel + Cloudflare)", () => {
  it("permanently redirects /transparency, /sitemap-page, and all 10 legacy .html category URLs in vercel.json", () => {
    const cfg = JSON.parse(readFileSync("vercel.json", "utf8"));
    const redirects = cfg.redirects as Array<{ source: string; destination: string; statusCode?: number; permanent?: boolean }>;
    const trans = redirects.find((r) => r.source === "/transparency");
    expect(trans?.destination).toBe("https://transparency.betterbagac.org/");
    expect(trans?.statusCode ?? (trans?.permanent ? 308 : 0)).toBe(308);

    const oldSitemap = redirects.find((r) => r.source === "/sitemap-page");
    expect(oldSitemap?.destination).toBe("/sitemap");
    expect(oldSitemap?.statusCode ?? (oldSitemap?.permanent ? 308 : 0)).toBe(308);

    for (const cat of LEGACY_CATEGORIES) {
      const rule = redirects.find((r) => r.source === `/services/${cat}.html`);
      expect(rule?.destination).toBe(`/services/${cat}`);
      expect(rule?.statusCode ?? (rule?.permanent ? 308 : 0)).toBe(308);
    }
  });

  it("mirrors all 308 redirects in Cloudflare public/_redirects", () => {
    const lines = readFileSync("public/_redirects", "utf8")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));
    expect(lines).toContain("/transparency https://transparency.betterbagac.org/ 308");
    expect(lines).toContain("/sitemap-page /sitemap 308");
    for (const cat of LEGACY_CATEGORIES) {
      expect(lines).toContain(`/services/${cat}.html /services/${cat} 308`);
    }
  });
});
```

- [ ] **Step 3: Configure Astro 5, Tailwind v4, React, Sitemap, Fonts, Vitest, Biome, dual-host redirects, and repo-local Astro 5 + Tailwind v4 skill**

Update `package.json` to remove Next.js/Leaflet/i18next dependencies and install `astro`, `@astrojs/react`, `@astrojs/sitemap`, `@tailwindcss/vite`, `tailwindcss`, `react`, `react-dom`, `chart.js`, `react-chartjs-2`, `lucide-react`, `zod`, `js-yaml`, `@fontsource-variable/newsreader`, `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono`, and dev deps `@biomejs/biome`, `vitest`, `@testing-library/react`, `@testing-library/user-event`, `jsdom`, `typescript`, `@types/react`, `@types/react-dom`, `@types/js-yaml`.
Define scripts: `dev` (`astro dev`), `build` (`astro check && astro build`), `preview` (`astro preview`), `lint` (`biome check`), `fix` (`biome check --write`), `test` (`vitest run`).
Create `astro.config.mjs` with `site: 'https://betterbagac.org'`, `output: 'static'`, `integrations: [react(), sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en-PH', fil: 'fil-PH' } } })]`, `vite: { plugins: [tailwindcss()] }`, and `i18n: { defaultLocale: 'en', locales: ['en', 'fil'], routing: { prefixDefaultLocale: false } }`.
Configure `tsconfig.json` (`astro/tsconfigs/strict`, aliases `@/*`, `@core/*`, `@site/*`), `vitest.config.ts` (`environment: 'node'`, per-file jsdom via `@vitest-environment jsdom`), `biome.json` (clean strict check covering `src/`, `tests/`, `scripts/`), `public/robots.txt` (pointing to `https://betterbagac.org/sitemap-index.xml`), `vercel.json`, and `public/_redirects` with `/transparency` (308), `/sitemap-page` → `/sitemap` (308), and all 10 `/services/<category>.html` → `/services/<category>` (308) rules.
Create `.agents/skills/astro-plaza-conventions/SKILL.md` pinning Astro 5 Content Layer (`src/content.config.ts` with `glob()`/`file()` loaders, never legacy `src/content/config.ts`), Tailwind CSS v4 (`@tailwindcss/vite` + `@import "tailwindcss";` + `@theme`, never `tailwind.config.js`), selective shadcn/ui strictly inside React islands, and `src/core/` vs `src/site/` isolation rules (auto-discovered by `dsh`'s `skill-filesystem`).
Remove Next.js leftovers (`next.config.js`, `next-env.d.ts`, legacy `public/assets/js/*`, `public/data/*`, `public/assets/css/*`).

- [ ] **Step 4: Run tests, lint, and build to verify scaffold**

Run: `pnpm test && pnpm lint && pnpm build`
Expected: `vercel-redirects.test.ts` PASS, `biome check` 0 errors / 0 warnings, `astro check && astro build` PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: scaffold Astro 5, Tailwind v4, React, Vitest, Biome, and Vercel routing"
```

---

### Task 2: Core Zod Schemas & Bagac Site Contract (`municipality.config.ts`, `theme.css`, Recolored Assets)

**Files:**
- Create: `src/core/schemas/provenance.ts`, `src/core/schemas/municipality.ts`, `src/core/schemas/collections.ts`, `src/core/schemas/index.ts`, `src/content.config.ts`
- Create: `src/site/municipality.config.ts`, `src/site/theme.css`, `src/styles/global.css`
- Modify: `src/site/assets/logo/*.svg` (recolored from Sea Navy to Narra `#2B1D14` / Baldosa `#9A3D24` / Warm Paper `#FCF9F2`)
- Test: `tests/schemas/provenance-and-collections.test.ts`

**Interfaces:**
- Consumes: Task 1 Astro + Zod + Tailwind v4 setup.
- Produces:
  - `ProvenanceSchema`, `SourceTier` (`"primary-official" | "official-social" | "news-civic" | "folklore-historical" | "unverified-legacy"`)
  - `MunicipalityConfigSchema`, `siteConfig: MunicipalityConfig`
  - `CategorySchema`, `ServiceSchema`, `FinanceSchema`, `DpwhDatasetSchema`, `StatisticsSchema`, `LegislativeSchema`, `NewsSchema`, `GovernmentSchema`, `HistorySchema`
  - Astro Content Collections registered in `src/content.config.ts` pointing at `src/site/content/`
  - Semantic CSS variables in `src/site/theme.css` mapped into Tailwind v4 `@theme` and shadcn tokens in `src/styles/global.css`

- [ ] **Step 1: Write failing schema contract tests**

Create `tests/schemas/provenance-and-collections.test.ts`:
```ts
import { describe, expect, it } from "vitest";
import { ProvenanceSchema, ServiceSchema, MunicipalityConfigSchema } from "@core/schemas";
import { siteConfig } from "@site/municipality.config";

describe("ProvenanceSchema", () => {
  it("requires retrievedAt for verified tiers and allows omitting it only for unverified-legacy", () => {
    expect(ProvenanceSchema.safeParse({
      sourceName: "BLGF", sourceTier: "primary-official", sourceUrl: "https://blgf.gov.ph/",
    }).success).toBe(false);

    expect(ProvenanceSchema.safeParse({
      sourceName: "BLGF", sourceTier: "primary-official", sourceUrl: "https://blgf.gov.ph/", retrievedAt: "2026-11-09",
    }).success).toBe(true);

    expect(ProvenanceSchema.safeParse({
      sourceName: "Legacy BetterBagac catalog", sourceTier: "unverified-legacy",
    }).success).toBe(true);
  });
});

describe("ServiceSchema", () => {
  it("forbids .html URLs and requires either internal slug or externalUrl", () => {
    expect(ServiceSchema.safeParse({
      id: "bad", slug: "bad.html", categoryId: "business", title: { en: "Bad" },
      description: { en: "Desc" }, office: "BPLO", isPartial: true,
      provenance: { sourceName: "Legacy", sourceTier: "unverified-legacy" },
    }).success).toBe(false);
  });
});

describe("Bagac municipality.config", () => {
  it("validates against MunicipalityConfigSchema with MIT code and CC0 content license", () => {
    const parsed = MunicipalityConfigSchema.parse(siteConfig);
    expect(parsed.license.code).toBe("MIT");
    expect(parsed.license.content).toBe("CC0 1.0");
    expect(parsed.author).toBe("BetterBagac Volunteers");
    expect(parsed.project.volunteerEmail).toBe("volunteer@betterbagac.org");
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `pnpm test tests/schemas/provenance-and-collections.test.ts`
Expected: FAIL with missing `@core/schemas` and `@site/municipality.config`.

- [ ] **Step 3: Implement Zod schemas, `src/content.config.ts`, `municipality.config.ts`, `theme.css`, and recolored SVG logos**

Implement `ProvenanceSchema` with `.superRefine()` enforcing ISO `YYYY-MM-DD` `retrievedAt` whenever `sourceTier !== "unverified-legacy"`.
Implement `ServiceSchema` supporting bilingual fields `{ en: string; fil?: string }`, `categoryId`, `slug` (regex `^[a-z0-9-]+$`, forbidding `.html`), optional `externalUrl` + `isOnline?: boolean`, `fee?`, `processingTime?`, `office`, `officeLocation?`, `officeHours?`, `isPartial: boolean`, `steps`, `requirements`, `faqs`, `relatedSlugs`, and `provenance`.
Implement schemas for `categories`, `finance`, `dpwh`, `statistics`, `legislative`, `news` (optional `body?: { en: string; fil?: string }` so summary-only items omit `/news/[slug]`), `government` (officials + 14 barangays), and `history` (timeline + origin folklore).
Create `src/site/municipality.config.ts` carrying all Bagac identity, LGU channels (attributed to Municipality), `transparency.betterbagac.org` link, `repo: { owner: "betterbagac", name: "betterbagac", branch: "main" }`, `license: { code: "MIT", content: "CC0 1.0" }`, `author: "BetterBagac Volunteers"`, and Plaza & Baldosa `chartPalette` (`["#9A3D24", "#2B1D14", "#1F5E48", "#B08D4F", "#3D5A6C", "#C26D3A", "#5E4B3C", "#7A8C6E"]`).
Create `src/site/theme.css` with exact Plaza & Baldosa CSS variables (`--bg-ground: #F6F1E7`, `--bg-band: #EAE0CE`, `--bg-surface: #FCF9F2`, `--ink: #2B1D14`, `--ink-muted: #5E4B3C`, `--border: #D6C6AC`, `--accent: #9A3D24`, `--accent-hover: #7A2E1A`, `--accent-brass: #B08D4F`, `--status-ok: #1F5E48`, `--status-warn: #8A4610`, `--status-alert: #B82924`, `--radius-container: 3px`, `--radius-control: 2px`, `--radius-stamp: 2px`, `--font-display: 'Newsreader Variable', Georgia, serif`, `--font-body: 'IBM Plex Sans', sans-serif`, `--font-mono: 'IBM Plex Mono', monospace`) plus shadcn variable bindings (`--background`, `--foreground`, `--primary`, `--card`, `--muted`, `--ring`, etc.).
Wire `src/styles/global.css` to import `@fontsource-variable/newsreader`, `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono`, `src/site/theme.css`, and Tailwind v4 `@theme`.
Copy existing BetterBagac SVG marks from `main:public/assets/images/logo/` into `src/site/assets/logo/` and `public/assets/images/logo/`, recoloring `#0a3d5c`/`#0A3D5C` fills to Narra (`#2B1D14`) and Baldosa (`#9A3D24`) (keeping white/cream variants for dark bars), and refresh `public/assets/images/banners/opengraph.png` in the Plaza & Baldosa palette.

- [ ] **Step 4: Run tests and lint**

Run: `pnpm test && pnpm lint`
Expected: PASS, 0 lint errors/warnings.

- [ ] **Step 5: Commit**

```bash
git add src/core/schemas src/content.config.ts src/site/municipality.config.ts src/site/theme.css src/styles/global.css src/site/assets public/assets/images/logo tests/schemas
git commit -m "feat: add core Zod schemas, Bagac Plaza & Baldosa theme tokens, and recolored logos"
```

---

### Task 3: Unified Data Migration into `src/site/content/` & Referential Integrity Suite

**Files:**
- Create: `src/site/content/categories/*.yaml` (10 canonical categories)
- Create: `src/site/content/services/*.yaml` (~80 unified one-file-per-service records)
- Create: `src/site/content/finance/fy2024.yaml`
- Create: `src/site/content/dpwh/projects.json`
- Create: `src/site/content/statistics/bagac.yaml`
- Create: `src/site/content/legislative/*.yaml` (2 verified ordinances)
- Create: `src/site/content/news/*.yaml` (5 summary-only items)
- Create: `src/site/content/government/bagac.yaml` (officials + 14 barangays)
- Create: `src/site/content/history/bagac.yaml` (7 timeline entries + bilingual *Lumbak + Tagak* / *Bakaw* origin card copy)
- Test: `tests/content/integrity.test.ts`

**Interfaces:**
- Consumes: Task 2 Zod schemas (`@core/schemas`) and legacy `main` datasets (`git show main:src/data/...`).
- Produces: Complete, Zod-valid, single-source-of-truth `src/site/content/` tree with 1 file per service, legislative record, and news item.

- [ ] **Step 1: Write failing content integrity test**

Create `tests/content/integrity.test.ts` asserting:
- Exactly 10 canonical categories exist (`certificates`, `business`, `tax-payments`, `social-services`, `health`, `agriculture`, `infrastructure`, `education`, `public-safety`, `environment`) with both `en` and `fil` names/descriptions.
- Every service YAML validates against `ServiceSchema`, references an existing `categoryId` in those 10 categories (0 references to `"online"` or `"government"`), has unique `slug`, and contains zero `.html` URLs.
- All 5 Filipizen billing services have valid `https://www.filipizen.com/partners/bataan_bagac/...` `externalUrl` and `isOnline: true`, assigned to `business` (3) and `tax-payments` (2).
- The 3 legacy orphan slugs (`mswdo`, `municipal-civil-registrar`, `municipal-general-services`) do not exist as separate files; canonical slugs (`mswdo-services`, `civil-registrar`, `general-services`) hold any merged authored content.
- At least 75 unified services exist (57 original catalog + promoted ~23 `categoriesContent.ts` cards as `isPartial: true`), with 18+ full authored guides and zero fabricated steps on partial services.
- `finance/fy2024.yaml` matches BLGF totals (`receipts.total === 237_775_283.29`, `expenditure === 184_362_276.65`, `provenance.sourceTier === "primary-official"`, `retrievedAt === "2026-11-09"`).
- `dpwh/projects.json` has exactly 118 rows (`completed: 92, ongoing: 5, forProcurement: 21`, `retrievedAt === "2026-10-25"`).
- `legislative/` has 2 verified ordinances (`retrievedAt === "2026-10-25"`).
- `history/bagac.yaml` has all 7 timeline years plus bilingual `originCard` (`provenance.sourceTier === "folklore-historical"`).
- `statistics/bagac.yaml` carries population (`32799`), 14 barangays, poverty estimates, and CMCI 2016–2024 pillar scores.

- [ ] **Step 2: Run test to verify failure**

Run: `pnpm test tests/content/integrity.test.ts`
Expected: FAIL (content directory empty).

- [ ] **Step 3: Migrate all legacy datasets into `src/site/content/`**

Write a one-off migration script (run and delete afterward, or keep in `scripts/migrate-from-legacy.mjs` if helpful) reading from `git show main:...` (`services.json`, `categoriesContent.ts`, `serviceDetailsContent.ts`, `categoriesFil.ts`, `serviceDetailsFil.ts`, `serviceDetailsBodyFil.ts`, `finance.ts`, `dpwh-projects.json`, `legislativeRecords.ts`, `government/page.tsx`, `statistics/page.tsx`, `Charts.tsx`, `news/page.tsx`, `homePage.ts`, `miscPages.ts`) to emit clean YAML/JSON files into `src/site/content/`.
Ensure:
- Unsourced legacy records receive `provenance: { sourceName: "Legacy BetterBagac portal (source pending verification)", sourceTier: "unverified-legacy" }`.
- Already-verified datasets (`finance`, `dpwh`, `legislative`) preserve exact primary `sourceUrl` and `retrievedAt`.
- `general-services` maps to `infrastructure` and `human-resource` maps to `certificates` (both cross-referenced on `/government`).
- `history/bagac.yaml` includes grounded bilingual EN/FIL *Lumbak + Tagak* folklore and *Bakaw* mangrove etymology copy explicitly noted as oral history / local folklore.

- [ ] **Step 4: Run integrity test, `astro check`, and lint**

Run: `pnpm test && pnpm lint && pnpm build`
Expected: All integrity assertions PASS, Astro Content Collections sync cleanly, 0 lint errors/warnings.

- [ ] **Step 5: Commit**

```bash
git add src/site/content tests/content
git commit -m "feat: migrate and unify all Bagac civic datasets into Zod-validated Content Collections"
```

---

### Task 4: Core i18n, Bilingual Route Helpers, GitHub Wikipedia URL Builders, Issue Templates & Search Index

**Files:**
- Create: `src/core/i18n/chrome.ts`, `src/core/i18n/routes.ts`
- Create: `src/core/lib/github.ts`, `src/core/lib/search.ts`, `src/core/lib/provenance.ts`
- Create: `.github/ISSUE_TEMPLATE/data-correction.yml`, `.github/ISSUE_TEMPLATE/missing-service-info.yml`, `.github/ISSUE_TEMPLATE/filipino-translation.yml`
- Test: `tests/core/i18n-github-search.test.ts`

**Interfaces:**
- Consumes: `siteConfig` (`@site/municipality.config`), `Service`, `Provenance` (`@core/schemas`).
- Produces:
  - `tChrome(lang: "en" | "fil", key: string, params?: Record<string, string | number>): string`
  - `localizePath(path: string, lang: "en" | "fil"): string`
  - `resolveLegacyLangRedirect(pathname: string, search: string): string | null`
  - `buildEditUrl(repo, filePath): string`, `buildHistoryUrl(repo, filePath): string`, `buildIssueUrl(repo, opts): string`, `buildMailtoFallback(email, opts): string`, `formatCitation(provenance): string`
  - `buildSearchIndex(services, categories): SearchEntry[]` & `searchServices(index, query, categoryId?): SearchEntry[]` (matching BOTH `en` and `fil` titles, descriptions, offices, keywords)

- [ ] **Step 1: Write failing unit tests covering Review Focus #1 and GitHub URL builders**

Create `tests/core/i18n-github-search.test.ts`:
```ts
import { describe, expect, it } from "vitest";
import { localizePath, resolveLegacyLangRedirect } from "@core/i18n/routes";
import { buildEditUrl, buildHistoryUrl, buildIssueUrl, formatCitation } from "@core/lib/github";
import { searchServices, type SearchEntry } from "@core/lib/search";

describe("bilingual routing & legacy ?lang=fil bridge", () => {
  it("mirrors EN and FIL paths and redirects ?lang=fil bookmarks", () => {
    expect(localizePath("/service-details/birth-certificate", "fil")).toBe("/fil/service-details/birth-certificate");
    expect(localizePath("/fil/budget", "en")).toBe("/budget");
    expect(resolveLegacyLangRedirect("/service-details/birth-certificate", "?lang=fil")).toBe("/fil/service-details/birth-certificate");
    expect(resolveLegacyLangRedirect("/fil/budget", "?lang=fil")).toBeNull();
  });
});

describe("Wikipedia-style GitHub contribution URLs", () => {
  const repo = { owner: "betterbagac", name: "betterbagac", branch: "main" };
  it("builds exact edit, history, and pre-filled issue template URLs", () => {
    expect(buildEditUrl(repo, "src/site/content/services/birth-certificate.yaml"))
      .toBe("https://github.com/betterbagac/betterbagac/edit/main/src/site/content/services/birth-certificate.yaml");
    expect(buildHistoryUrl(repo, "src/site/content/services/birth-certificate.yaml"))
      .toBe("https://github.com/betterbagac/betterbagac/commits/main/src/site/content/services/birth-certificate.yaml");
    const issueUrl = buildIssueUrl(repo, {
      template: "data-correction.yml",
      recordId: "services/birth-certificate#fee",
      pageUrl: "https://betterbagac.org/service-details/birth-certificate",
      currentValue: "₱150",
    });
    expect(issueUrl).toContain("template=data-correction.yml");
    expect(issueUrl).toContain("birth-certificate");
    expect(formatCitation({ sourceName: "BLGF", sourceTier: "primary-official", retrievedAt: "2026-11-09", sourceUrl: "https://blgf.gov.ph/" }))
      .toContain("BLGF (retrieved 2026-11-09)");
  });
});

describe("dual-language service search", () => {
  const entries: SearchEntry[] = [
    {
      slug: "birth-certificate", categoryId: "certificates", isOnline: false, isPartial: false,
      hrefEn: "/service-details/birth-certificate", hrefFil: "/fil/service-details/birth-certificate",
      titleEn: "Birth Certificate", titleFil: "Sertipiko ng Kapanganakan",
      descEn: "Certified true copy", descFil: "Sertipikadong kopya", office: "Civil Registrar",
      keywords: ["psa", "birth", "kapanganakan"],
    },
    {
      slug: "real-property-tax-billing", categoryId: "tax-payments", isOnline: true, isPartial: false,
      externalUrl: "https://www.filipizen.com/partners/bataan_bagac/rptis/billing",
      hrefEn: "https://www.filipizen.com/partners/bataan_bagac/rptis/billing",
      hrefFil: "https://www.filipizen.com/partners/bataan_bagac/rptis/billing",
      titleEn: "Real Property Tax Billing", titleFil: "Buwis sa Ari-arian (Amilyar)",
      descEn: "Pay RPT online", descFil: "Magbayad ng amilyar online", office: "Treasurer",
      keywords: ["rpt", "amilyar", "filipizen"],
    },
  ];

  it("matches Filipino queries like 'sertipiko' and 'amilyar' as well as English queries", () => {
    expect(searchServices(entries, "sertipiko").map((e) => e.slug)).toContain("birth-certificate");
    expect(searchServices(entries, "amilyar").map((e) => e.slug)).toContain("real-property-tax-billing");
    expect(searchServices(entries, "birth").map((e) => e.slug)).toContain("birth-certificate");
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `pnpm test tests/core/i18n-github-search.test.ts`
Expected: FAIL (modules missing).

- [ ] **Step 3: Implement core i18n, GitHub URL builders, search index, provenance summary helper, and GitHub Issue Forms**

Implement `src/core/i18n/chrome.ts` (generic EN/FIL strings for navigation, buttons, provenance tiers, Wikipedia actions, partial notices, live widget states, accessibility/legal banners — zero `"Bagac"` literals; use `{municipality}` / `{siteName}` interpolation).
Implement `src/core/i18n/routes.ts`, `src/core/lib/github.ts`, `src/core/lib/search.ts` (case-insensitive normalized token search across EN + FIL fields), and `src/core/lib/provenance.ts` (aggregates per-collection source tiers, counts, and latest retrieval dates for `/data-sources`).
Create `.github/ISSUE_TEMPLATE/data-correction.yml`, `missing-service-info.yml`, and `filipino-translation.yml` with matching field IDs (`record`, `page`, `current`, `proposed`, `source`) consumed by `buildIssueUrl`.

- [ ] **Step 4: Run tests and lint**

Run: `pnpm test && pnpm lint`
Expected: PASS, 0 lint errors/warnings.

- [ ] **Step 5: Commit**

```bash
git add src/core/i18n src/core/lib .github/ISSUE_TEMPLATE tests/core
git commit -m "feat: add core i18n, dual-language search, GitHub contribution URLs, and issue forms"
```

---

### Task 5: Modular Layout Shell, Bagac Static Motifs & Slot Architecture (`src/core/` Isolation Gate)

**Files:**
- Create: `src/core/layouts/BaseLayout.astro`, `src/core/layouts/PageShell.astro`
- Create: `src/core/components/HotlineBar.astro`, `src/core/components/Header.astro`, `src/core/components/Footer.astro`, `src/core/components/WikiActionBar.astro`
- Create: `src/site/motifs/HeaderCornice.astro`, `src/site/motifs/SearchFrame.astro`, `src/site/motifs/MotifDivider.astro`, `src/site/motifs/OriginCard.astro`, `src/site/motifs/index.ts`
- Create: `src/site/slots/index.ts`
- Test: `tests/core/modularity-isolation.test.ts`

**Interfaces:**
- Consumes: Task 2 `siteConfig` & `theme.css`, Task 4 `tChrome`, `localizePath`, `buildEditUrl`, `buildHistoryUrl`, `buildIssueUrl`.
- Produces:
  - `PageShell.astro` accepting `{ lang, title, description, canonicalPath, sourceFilePath?, showOriginMotif? }` with named Astro slots for both static motifs (`HeaderCornice`, `MotifDivider`) and optional municipality React islands (`src/site/slots/index.ts`).
  - `WikiActionBar.astro` rendering `Read · Edit this page · View history · Report issue`.
  - Bagac motif pack: 4px Baldosa cornice, Capiz search frame, engraved *Lumbak + Tagak* SVG divider, and bilingual `OriginCard.astro`.

- [ ] **Step 1: Write failing modularity isolation test (Review Focus #5)**

Create `tests/core/modularity-isolation.test.ts`:
```ts
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

describe("src/core/ municipality-agnostic boundary", () => {
  it("contains zero hardcoded 'Bagac' brand/place copy or Bagac Plaza hex literals", () => {
    const files = walk("src/core");
    const violations: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      if (/\bBagac\b|betterbagac\.org|#9A3D24|#F6F1E7|#EAE0CE|#2B1D14/i.test(text)) {
        violations.push(file);
      }
    }
    expect(violations).toEqual([]);
  });
});
```

- [ ] **Step 2: Implement `BaseLayout.astro`, `PageShell.astro`, shell components, and Bagac motifs/slots**

Build `BaseLayout.astro`: sets `<html lang={lang}>`, `<link rel="alternate" hreflang="en|fil">`, localized `<title>` & Open Graph tags, `<meta name="author" content={siteConfig.author} />`, skip link (`#main-content`), tiny inline `?lang=fil` redirect bridge, and imports `src/styles/global.css`.
Build `HotlineBar.astro` (emergency 911/143 + independent volunteer portal notice), `Header.astro` (sticky header with site logo, nav links, Transparency dropdown pointing to `/budget` + `transparency.betterbagac.org ↗`, always-visible `EN | FIL` static `<a href>` toggle on both desktop and mobile, and CSS-only `<details>` mobile menu — 0 KB JS!), `Footer.astro` (`MIT` code / `Public Domain (CC0 1.0)` content, `volunteer@betterbagac.org`, Municipality-attributed LGU channels, `/data-sources` link), and `WikiActionBar.astro`.
Build Bagac's `src/site/motifs/`:
- `HeaderCornice.astro` (4px Baldosa Terracotta cornice band)
- `SearchFrame.astro` (Capiz-shell grid container wrapping `<slot />`)
- `MotifDivider.astro` (engraved single-line *Lumbak* twin coastal hills + *Tagak* white herons SVG)
- `OriginCard.astro` (renders `history/bagac.yaml`'s bilingual `originCard` with `Local Folklore · Oral History` stamp)
Create `src/site/slots/index.ts` defining typed optional React island slot hooks (`HeroCounterSlot`, `SidebarSlot`) defaulting to `null` for Bagac (ready for any fork to drop in custom islands).

- [ ] **Step 3: Run isolation test, lint, and build**

Run: `pnpm test && pnpm lint && pnpm build`
Expected: PASS, 0 violations in `src/core/`, 0 lint errors/warnings.

- [ ] **Step 4: Commit**

```bash
git add src/core/layouts src/core/components src/site/motifs src/site/slots tests/core/modularity-isolation.test.ts
git commit -m "feat: build modular Astro page shell, Bagac motifs, and core isolation test"
```

---

### Task 6: Selective shadcn/ui Setup & Shared `<CivicFact>` Inline Provenance Popover

**Files:**
- Create: `components.json`, `src/core/lib/cn.ts`, `src/core/islands/ui/{button,popover,dialog,tabs,accordion,input,badge}.tsx`
- Create: `src/core/components/CivicFact.astro`, `src/core/islands/CivicFactPopover.tsx`
- Test: `tests/islands/civic-fact-popover.test.tsx`

**Interfaces:**
- Consumes: Task 2 `Provenance`, Task 4 `buildEditUrl`, `buildHistoryUrl`, `buildIssueUrl`, `buildMailtoFallback`, `formatCitation`, `tChrome`.
- Produces:
  - `CivicFact.astro`: static wrapper rendering `<slot />` + quiet inline source stamp (`[BLGF · 2026-11-09]` or `[Source pending]`) with `data-civic-fact` JSON payload (0 KB JS by itself).
  - `CivicFactPopover.tsx`: single shared React + shadcn `Popover` island mounted once in `PageShell.astro` (`client:idle`), delegating hover/focus (desktop) and tap (mobile) across all `[data-civic-fact]` triggers on the page.

- [ ] **Step 1: Write failing React island test for `<CivicFactPopover>` (Review Focus #4)**

Create `tests/islands/civic-fact-popover.test.tsx` (`// @vitest-environment jsdom`):
- Renders two `[data-civic-fact]` trigger buttons (Fact A: BLGF FY 2024 Revenue, Fact B: Unverified legacy service fee) alongside `<CivicFactPopover lang="en" repo={...} volunteerEmail="volunteer@betterbagac.org" />`.
- Asserts clicking/tapping Fact A opens popover displaying `"Primary Official"`, `"BLGF"`, `"2026-11-09"`, Verify source link, Report issue GitHub URL, Edit on GitHub URL, View history URL, Copy citation button, and `mailto:volunteer@betterbagac.org` fallback.
- Asserts pressing `Escape` closes the popover.
- Asserts rapidly focusing/clicking Fact B immediately replaces Fact A's provenance with `"Source pending verification"` and Fact B's exact file path (no stale Fact A URLs).

- [ ] **Step 2: Run test to verify failure**

Run: `pnpm test tests/islands/civic-fact-popover.test.tsx`
Expected: FAIL (component missing).

- [ ] **Step 3: Add minimal shadcn/ui primitives and implement `CivicFact.astro` + `CivicFactPopover.tsx`**

Configure `components.json` (`src/core/islands/ui`, CSS variables bound to `src/site/theme.css`). Install only needed Radix primitives (`@radix-ui/react-popover`, `@radix-ui/react-dialog`, `@radix-ui/react-tabs`, `@radix-ui/react-accordion`, `clsx`, `tailwind-merge`).
Implement `CivicFact.astro` (outputs accessible `<button type="button" data-civic-fact={JSON.stringify(payload)}>` stamp with crisp `IBM Plex Mono` micro-label and `2px` Terracotta focus ring) and `CivicFactPopover.tsx` (event delegation for hover/focus/click, viewport-safe positioning, Escape/outside-click dismissal, clipboard copy confirmation). Mount `<CivicFactPopover client:idle />` inside `PageShell.astro`.

- [ ] **Step 4: Run tests and lint**

Run: `pnpm test && pnpm lint`
Expected: PASS, 0 lint errors/warnings.

- [ ] **Step 5: Commit**

```bash
git add components.json src/core/lib/cn.ts src/core/islands/ui src/core/components/CivicFact.astro src/core/islands/CivicFactPopover.tsx src/core/layouts/PageShell.astro tests/islands/civic-fact-popover.test.tsx
git commit -m "feat: add selective shadcn/ui primitives and shared CivicFact provenance popover"
```

---

### Task 7: Interactive React Islands (`SearchModal`, `DPWHTable`, `StatsCharts`, `LiveStatusBar`, `ServiceFaqAccordion`)

**Files:**
- Create: `src/core/islands/SearchModal.tsx`, `src/core/islands/DPWHTable.tsx`, `src/core/islands/StatsCharts.tsx`, `src/core/islands/LiveStatusBar.tsx`, `src/core/islands/ServiceFaqAccordion.tsx`
- Test: `tests/islands/live-status-and-search.test.tsx`, `tests/islands/dpwh-and-faq.test.tsx`

**Interfaces:**
- Consumes: Task 4 `searchServices`, Task 6 shadcn primitives (`Dialog`, `Tabs`, `Accordion`, `Input`, `Button`), `siteConfig.chartPalette`, `siteConfig.geo`.
- Produces: Five focused React islands with strict explicit hydration (`client:load` for hero search & live strip, `client:visible` for DPWH table, stats charts, and FAQ accordion).

- [ ] **Step 1: Write failing island tests covering Review Focus #1, #2, #3, #4**

Create `tests/islands/live-status-and-search.test.tsx` (`// @vitest-environment jsdom`):
- `LiveStatusBar`: mocks `fetch` rejecting with 500 / network error → asserts component renders explicit `"Unavailable"` and a working `"Retry"` button, and **never** renders `"29°C"` or `"₱64"`. When mocked with valid Open-Meteo & Frankfurter JSON, renders formatted temperature + rate + live timestamp.
- `SearchModal`: opens via trigger button or `/` shortcut, typing `"amilyar"` returns the external Filipizen RPT link with `target="_blank"` and `rel="noopener noreferrer"`; typing `"sertipiko"` returns `/fil/service-details/birth-certificate` when `lang="fil"`.

Create `tests/islands/dpwh-and-faq.test.tsx` (`// @vitest-environment jsdom`):
- `DPWHTable`: filters by category tab AND text search input (upgrading the legacy table!), formats peso budgets with `tabular-nums`, paginates with "Load more", and attaches `data-civic-fact` provenance triggers per row.
- `ServiceFaqAccordion`: opens and closes FAQ items via keyboard `Enter`/`Space` on `<button>` triggers (no clickable `<div>`s).

- [ ] **Step 2: Run tests to verify failure**

Run: `pnpm test tests/islands`
Expected: FAIL (islands missing).

- [ ] **Step 3: Implement all five React islands**

- `SearchModal.tsx`: shadcn `Dialog` + instant bilingual search using `searchServices` (supports category quick-filter chips, keyboard arrow/Escape navigation, and safe external link handling).
- `DPWHTable.tsx`: shadcn `Tabs` (All / Roads & Bridges / Flood Control / Buildings / Water Supply) + text filter `Input` + right-aligned tabular peso column + earth-toned status stamps + per-row `data-civic-fact` trigger.
- `StatsCharts.tsx`: Chart.js wrappers for Population Trends, Barangay Population Bar, and CMCI Pillar Score Trends reading `siteConfig.chartPalette` and typed `statistics` collection props (zero legacy hardcoded defaults or unused budget charts).
- `LiveStatusBar.tsx`: lightweight `fetch` with `AbortController` + 10s timeout for Open-Meteo & Frankfurter; explicit `loading`, `live` (with observed/published timestamp), and `error` (`Unavailable` + `Retry` button) states.
- `ServiceFaqAccordion.tsx`: shadcn `Accordion` for accessible keyboard-navigable service FAQs.

- [ ] **Step 4: Run tests and lint**

Run: `pnpm test && pnpm lint`
Expected: PASS, 0 lint errors/warnings.

- [ ] **Step 5: Commit**

```bash
git add src/core/islands tests/islands
git commit -m "feat: implement interactive React islands with honest live states and WCAG controls"
```

---

### Task 8: Homepage & Service Directory Routes (Static EN + `/fil/`)

**Files:**
- Create: `src/core/components/ServiceCard.astro`, `src/core/components/TenDoorsGrid.astro`, `src/core/components/HistoryTimeline.astro`
- Create: `src/core/pages/HomePage.astro`, `src/core/pages/ServicesIndexPage.astro`, `src/core/pages/ServiceCategoryPage.astro`, `src/core/pages/ServiceDetailPage.astro`
- Create: `src/pages/index.astro`, `src/pages/services/index.astro`, `src/pages/services/[category].astro`, `src/pages/service-details/[slug].astro`
- Create: `src/pages/fil/index.astro`, `src/pages/fil/services/index.astro`, `src/pages/fil/services/[category].astro`, `src/pages/fil/service-details/[slug].astro`
- Test: `tests/pages/services-fallback.test.ts`

**Interfaces:**
- Consumes: Task 3 Content Collections (`categories`, `services`, `finance`, `dpwh`, `history`, `news`), Task 5 `PageShell` + Bagac motifs, Task 6 `CivicFact`, Task 7 `SearchModal`, `LiveStatusBar`, `ServiceFaqAccordion`.
- Produces: Static EN + FIL routes for `/`, `/services`, `/services/[category]` (10 categories), and `/service-details/[slug]` (~75 internal services; external Filipizen services never emit dead internal routes).

- [ ] **Step 1: Write failing service localization fallback & route generation test (Review Focus #2)**

Create `tests/pages/services-fallback.test.ts` testing helper `resolveLocalizedService(service, lang)` from `src/core/lib/services.ts`:
- When `lang === "fil"` and `service.title.fil` is omitted, returns `service.title.en` plus `isTranslationMissing: true` (so UI renders Filipino chrome + English copy + a "Contribute Filipino translation" hint, never `undefined`).
- Filters `getInternalServices(services)` to exclude all 5 `externalUrl` Filipizen entries so `getStaticPaths()` never generates `/service-details/` pages for external billing URLs.

- [ ] **Step 2: Run test to verify failure**

Run: `pnpm test tests/pages/services-fallback.test.ts`
Expected: FAIL (`src/core/lib/services.ts` missing).

- [ ] **Step 3: Implement `src/core/lib/services.ts`, static components, and EN + FIL pages**

- `HomePage.astro`: 2-column Errand Counter hero on Piedra Stone (`#EAE0CE`) with Capiz `SearchFrame` wrapping `SearchModal` + 4 quick-errand chips on left, verified Bagac Civic Ledger (wrapping key figures in `<CivicFact>`) + `LiveStatusBar` on right; `TenDoorsGrid` (5×2 Roman-numeral `I–X` clickable category grid); latest verified news teasers (from `news` collection); `MotifDivider` (*Lumbak + Tagak* engraving); `HistoryTimeline` + `OriginCard`; OpenStreetMap iframe + weather block.
- `ServicesIndexPage.astro` & `ServiceCategoryPage.astro`: all 10 categories; every single service card clickable (internal `<a href>` for internal services, external `<a target="_blank" rel="noopener noreferrer">` with `Filipizen ↗` stamp for external billing services); `Online / Filipizen` indicator; `WikiActionBar`.
- `ServiceDetailPage.astro`: renders full authored guides (quick stats wrapped in `<CivicFact>`, numbered steps, requirements, `ServiceFaqAccordion`, office sidebar) OR honest `isPartial: true` notice (showing only held fields + LGU trunkline, never blank sections); `WikiActionBar` pointing directly to `src/site/content/services/<slug>.yaml`.
- Create thin EN (`src/pages/...`) and FIL (`src/pages/fil/...`) route files calling `getStaticPaths()` and delegating to `src/core/pages/*`.

- [ ] **Step 4: Run tests, lint, and build**

Run: `pnpm test && pnpm lint && pnpm build`
Expected: PASS; all EN & FIL service routes pre-rendered in `dist/`.

- [ ] **Step 5: Commit**

```bash
git add src/core/lib/services.ts src/core/components src/core/pages src/pages tests/pages/services-fallback.test.ts
git commit -m "feat: build static EN/FIL homepage, Ten Doors directory, category, and service detail pages"
```

---

### Task 9: Budget, Statistics, Government, Legislative, News, Legal, Supporting Pages & `/data-sources`

**Files:**
- Create: `src/core/components/LegislativeList.astro`, `src/core/components/DataSourcesTable.astro`
- Create: `src/core/pages/{BudgetPage,StatisticsPage,GovernmentPage,LegislativePage,OrdinanceFrameworkPage,ResolutionFrameworkPage,NewsListPage,NewsDetailPage,FaqPage,ContactPage,DataSourcesPage,AccessibilityPage,PrivacyPage,TermsPage,SitemapPage,NotFoundPage}.astro`
- Create: EN route wrappers in `src/pages/` and mirrored FIL wrappers in `src/pages/fil/` + `src/pages/404.astro`
- Test: `tests/pages/provenance-ledger.test.ts`

**Interfaces:**
- Consumes: Task 3 Content Collections (`finance`, `dpwh`, `statistics`, `government`, `legislative`, `news`), Task 4 `buildProvenanceSummary`, Task 5 `PageShell` + `WikiActionBar`, Task 6 `CivicFact`, Task 7 `DPWHTable`, `StatsCharts`, `ServiceFaqAccordion`.
- Produces: Complete EN & FIL route parity plus the new public read-only `/data-sources` & `/fil/data-sources` pages.

- [ ] **Step 1: Write failing `/data-sources` aggregation test**

Create `tests/pages/provenance-ledger.test.ts` verifying `buildProvenanceSummary()` aggregates every Content Collection with accurate record counts (total, verified, `unverified-legacy`, partial), source tiers, and latest `retrievedAt` date.

- [ ] **Step 2: Run test to verify failure**

Run: `pnpm test tests/pages/provenance-ledger.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement all remaining core pages and EN/FIL route wrappers**

Ensure every spec guardrail lands verbatim:
- `/budget`: FY 2024 BLGF SRE metrics (wrapped in `<CivicFact>`), clarifying sentence distinguishing the 118 DPWH contract rows from FY 2027 LGU appropriations on `transparency.betterbagac.org`, and `DPWHTable` (`client:visible`).
- `/statistics`: FY 2024 finance summary (same `finance` collection), PSA population & 14 barangays, poverty estimates, CMCI 2016–2024 pillar scores (from `statistics` collection), and `StatsCharts` (`client:visible`).
- `/government`: municipal officials, offices (cross-linking `general-services` and `human-resource`), and 14 barangays from `government` collection.
- `/legislative` + `ordinance-framework` + `resolution-framework`: verified records + honest empty-state for resolutions.
- `/news`: self-contained summary cards from `news` collection (no dead "Read More" links); `/news/[slug]` generated via `getStaticPaths()` ONLY for entries where `body` is present.
- `/data-sources` & `/fil/data-sources`: auto-generated read-only provenance ledger + 4-stage Discover → Stage → Human Check → Publish methodology + direct GitHub history links.
- `/terms`: MIT (source code) / Public Domain CC0 1.0 (civic content & compiled data), noting third-party PDFs/marks retain original owners' rights; English body with Filipino notice on `/fil/terms`.
- `/privacy`: honest zero-analytics statement (Google Analytics claim removed); English body with Filipino notice on `/fil/privacy`.
- `/accessibility`: honest *working toward WCAG 2.1 Level AA* statement (unverified "Conformant" badge removed) with `volunteer@betterbagac.org` alternative-access contact.
- `/faq`, `/contact` (LGU channels clearly attributed to Municipality vs. `volunteer@betterbagac.org`), `/sitemap` (10 canonical categories only, linking `/government` — zero 404s), and `404.astro`.

- [ ] **Step 4: Run tests, lint, and build**

Run: `pnpm test && pnpm lint && pnpm build`
Expected: PASS, 0 lint errors/warnings.

- [ ] **Step 5: Commit**

```bash
git add src/core/components src/core/pages src/pages tests/pages/provenance-ledger.test.ts
git commit -m "feat: build budget, statistics, government, legislative, news, legal, and /data-sources pages"
```

---

### Task 10: Post-Build `dist/` Verification Suite (Links, Zero-JS Hygiene, SEO) & Docs Sync

**Files:**
- Create: `tests/build/dist-audit.test.ts`
- Modify: `AGENTS.md`, `PRODUCT.md`, `DESIGN.md`, `ARCHITECTURE.md`, `PROJECT.md`, `README.md`, `.github/copilot-instructions.md`

**Interfaces:**
- Consumes: Complete `dist/` output from `pnpm build` (Tasks 1–9).
- Produces: Automated post-build quality gate verifying zero dead internal links, zero heavy island JS on static reading pages, full EN/FIL + sitemap/robots coverage, and fully synchronized repository docs.

- [ ] **Step 1: Write post-build `dist/` audit test (Review Focus #5)**

Create `tests/build/dist-audit.test.ts` scanning every generated HTML file under `dist/`:
- Every internal `<a href="/...">` (excluding external `https://`, `mailto:`, `tel:`, `#`, and `/transparency` which Vercel redirects) resolves to an existing `dist/.../index.html` or `dist/...` asset (zero 404s!).
- Every expected EN route has a matching `/fil/...` counterpart with `<html lang="fil">` and `<link rel="alternate" hreflang="en">`.
- `dist/sitemap-index.xml` and `dist/robots.txt` exist and are non-empty.
- Pure reading pages (`dist/terms/index.html`, `dist/privacy/index.html`, `dist/government/index.html`, `dist/data-sources/index.html`) do NOT include `StatsCharts`, `DPWHTable`, or `chart.js` script chunks (only optional tiny `CivicFactPopover` / `SearchModal` trigger islands if present on shell).
- Zero occurrences of `"Ramon Logan Jr."` or `"Google Analytics"` anywhere in `dist/**/*.html`.

- [ ] **Step 2: Run full build + `dist/` audit test**

Run: `pnpm build && pnpm test && pnpm lint`
Expected: All tests PASS (including `dist-audit.test.ts`), 0 Biome errors/warnings.

- [ ] **Step 3: Visually inspect built pages via browser subagent (parent session)**

Start `pnpm preview` locally and inspect desktop (`1440×900`) and mobile (`390×844`) views of `/`, `/fil`, `/services/business`, `/service-details/birth-certificate`, `/service-details/barangay-clearance` (partial), `/budget` (DPWH table + `<CivicFact>` popover), `/statistics`, and `/data-sources` in the browser subagent to verify Plaza & Baldosa rendering, Filipino text wrapping, `<CivicFact>` hover/tap popovers, and zero console errors.

- [ ] **Step 4: Sync repository docs to the new Astro + Plaza & Baldosa reality**

Update `AGENTS.md` (Astro commands, expanded credible-source research protocol with source tiers, `src/core/` vs `src/site/` boundary rule, Biome 0-error baseline), `PRODUCT.md` (MIT / CC0 1.0 license, unified ~80 services, `/data-sources`, `<CivicFact>`), `DESIGN.md` (Plaza & Baldosa + Newsreader/IBM Plex Sans/IBM Plex Mono + *Lumbak + Tagak* motif), `ARCHITECTURE.md` (Astro 5 static + islands + Content Collections + `vercel.json`), `PROJECT.md` (Phase 1 done, Phase 2 `/_review` next), `README.md`, and `.github/copilot-instructions.md`.

- [ ] **Step 5: Final verification & commit**

Run: `pnpm build && pnpm test && pnpm lint && git status -sb`
Expected: Clean build, all tests PASS, 0 Biome errors/warnings.

```bash
git add -A
git commit -m "test(build): add dist link/hygiene audit and sync docs for Astro Plaza & Baldosa"
```
