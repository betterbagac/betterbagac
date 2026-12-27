# AGENTS.md

Operating guide for agents working in this repository. Read this file,
`.agents/skills/astro-plaza-conventions/SKILL.md`, and the docs in the map below
before changing anything.

## Repo Orientation & Document Map

BetterBagac (`betterbagac.org`) is an independent, volunteer-run portal for the
Municipality of Bagac, Bataan. It is an Astro 5 static site (`output: "static"`)
with Tailwind CSS v4, TypeScript strict mode, and selective React 18 + shadcn/ui
islands; it is our own product, not an official LGU system.

| Document | Purpose |
| --- | --- |
| `AGENTS.md` | Agent operating rules: skill reference, delegation, research protocol, non-negotiables, commands, and verification baseline. |
| `.agents/skills/astro-plaza-conventions/SKILL.md` | Authoritative Astro 5 + Tailwind v4 + Plaza & Baldosa implementation conventions. |
| `PRODUCT.md` | Product purpose, users, capabilities, constraints, evidence, and product principles. |
| `DESIGN.md` | Plaza & Baldosa design system: palette, typography, geometry, motifs, and components. |
| `ARCHITECTURE.md` | Verified Astro 5 architecture: content collections, routing, islands, provenance, redirects, tests, and boundaries. |
| `PROJECT.md` | Working notes: Phase 1 completion, two-host boundaries, upstream status, and Phase 2 backlog. |

## Delegation

- **Executor:** `delegate-dsh`
- **Routing & escalation:**
  - **Backend / data / config / scripts:** `~/.dsh/models/deepseek-v4.1-flash-low.yml` → escalate to `~/.dsh/models/deepseek-v4.1-flash-high.yml`
  - **Frontend / Astro / React / CSS:** `~/.dsh/models/deepseek-v4.1-flash-low.yml` → escalate to parent session
  - **Code review:** `~/.dsh/models/deepseek-v4.1-flash-high.yml` (verify high-risk diffs directly in the parent session)
- **Escalation trigger:** escalate after 2 failed attempts (stop-loss) or upfront for complex cross-cutting state, schema/routing, or security changes.
- **Delegate for:** implementation plans, non-trivial edits/refactors, test-fix loops, and read-only diff/QA reviews (roles: general implementation, documentation sync, code review)
- **Keep native:** planning, architecture, final git diff and build/lint verification, browser/visual inspection, live government-information web research (native web search / browser tools), and Impeccable visual/critique/document passes (`impeccable` skill and `.github/agents/impeccable-*.agent.md`)
- **Role rule:** when delegating a project role (e.g., `.agents/agents/<role>.md`), instruct the executor to follow that role file directly and not delegate or invoke subagents.

## UI & Design Craft (Impeccable)

- **Default for all UI work.** Before creating or editing any `.astro` page, layout, component, motif, React island, or stylesheet, load the `impeccable` skill (at minimum `reference/craft-floor.md`) alongside `DESIGN.md` and `.agents/skills/astro-plaza-conventions/SKILL.md`.
- **Executor delegation rule.** Headless `dsh` does not auto-load global Impeccable skills or `.github/hooks/`. Whenever delegating UI edits to `dsh`, instruct it to enforce the **Impeccable Craft Floor** checklist in `.agents/skills/astro-plaza-conventions/SKILL.md` (no eyebrow/kicker labels above headings, no `border-l-4` side stripes outside `OriginCard`, `>=12px` functional UI text, themed browser surfaces, restrained elevation shadows on overlays, `lucide-react` icons over raw Unicode, `>=44px` mobile touch targets, and no modal gate on a primary inline search task).
- **Verification & sidecar sync.** After major UI changes or milestones, run a native Impeccable `critique`/`polish` pass (including `impeccable detect --json` against changed source and built `dist/` HTML) and keep `DESIGN.md` + `.impeccable/design.json` synchronized via `document`.

## Government & Civic Information Research Protocol

- Keep live web research for Philippine government/LGU data native to the
  orchestrator's own web search and browser tools; never delegate live civic
  fact-finding to dsh.
- Research is **NOT limited to `.gov.ph`**. Any credible source may be used,
  including:
  - **Official portals:** `bagac.gov.ph` (Citizens Charter, Transparency Seal,
    Contact Us, Sangguniang Bayan), PSA, BLGF, DPWH Transparency Portal,
    DTI-CMCI, `ordinances.ph`, 1Bataan Sangguniang Panlalawigan records, and
    official LGU service portals such as Filipizen.
  - **Verified LGU official social channels:** e.g. the Municipality's official
    Facebook page for advisories and announcements.
  - **News & civic reporting:** PIA, PNA, 1Bataan, PhilAtlas, and reputable
    regional news reporting.
  - **Folklore & historical sources:** local oral history, community archives,
    and historical accounts used for origin stories such as *Lumbak + Tagak* and
    *Bakaw*.
- Every candidate record must be staged for human review (in
  `src/site/content/_staging/` for the Phase 2 `/_review` workbench, or in a
  review PR until that workbench lands) with:
  - `sourceName` and `sourceUrl` (when available),
  - `sourceTier` set to exactly one of:
    - `primary-official` — official government/agency portal or record
    - `official-social` — verified LGU official social advisory
    - `news-civic` — credible news or civic reporting
    - `folklore-historical` — local oral history / folklore / historical account
    - `unverified-legacy` — migrated legacy record awaiting primary verification
  - `retrievedAt` as an ISO `YYYY-MM-DD` date (required for every tier except
    `unverified-legacy`), and
  - `excerpt` quoting the supporting passage.
- Strict verification rule: never invent or guess missing steps, fees, office
  hours, counts, sources, or Filipino legal translations — omit the fact or mark
  the record/page partial instead. Never let scraped or AI-gathered data land
  directly in production content without human approval.

## Non-Negotiable Rules

- **Independent volunteer-run portal.** This is not an official LGU website and
  must never imply affiliation with the Municipality of Bagac, the LGU, or Las
  Casas Filipinas de Acuzar. Attribute LGU channels (phone, email, hours,
  addresses) to the Municipality, never as the project's own. The project inbox
  is `volunteer@betterbagac.org`.
- **Two-host boundary.** `betterbagac.org` is this repository.
  `transparency.betterbagac.org` is a separate config-only fork of
  `bettergovph/transparency-portal` carrying the FY2027 budget record.
  `/transparency` permanently redirects (`308`) to that host. Never merge the
  two or port its code here.
- **Own product, dormant upstream.** Upstream `BetterSolano/bettersolano`
  (`react-typescript`) has been dormant since 2026-01-30. Treat this as our own
  product; upstream is inspiration only, not a sync target.
- **Strict `src/core/` vs. `src/site/` isolation.** `src/core/` is 100%
  municipality-agnostic (layouts, 0-KB-JS components, selective islands, schemas,
  i18n chrome, utilities). It must never contain `"Bagac"`, `betterbagac.org`,
  or Plaza & Baldosa hex literals. All municipality identity, branding, LGU
  channels, tokens, assets, motifs, island slots, and content live only in
  `src/site/` (`municipality.config.ts`, `theme.css`, `assets/`, `motifs/`,
  `slots/`, `content/`). Enforced by
  `tests/core/modularity-isolation.test.ts`. Aliases: `@/*` → `src/*`,
  `@core/*` → `src/core/*`, `@site/*` → `src/site/*`.
- **Astro 5 Content Layer single source of truth.** All civic data lives in
  `src/site/content/` across 9 Zod-validated collections registered in
  `src/content.config.ts` (`categories`, `services`, `finance`, `dpwh`,
  `statistics`, `legislative`, `news`, `government`, `history`) using
  `glob()`/`file()` loaders from `astro/loaders`. Never create the legacy
  `src/content/config.ts`. No `.html` URLs in service data: internal routes are
  `/service-details/<slug>`; the 5 Filipizen billing services are absolute
  `https://` `externalUrl` entries rendered with `target="_blank"
  rel="noopener noreferrer"`; legacy `/services/<category>.html` URLs redirect
  `308` to `/services/<category>`.
- **Zero-JS reading pages + selective islands.** Static reading pages are
  `.astro` components rendered at build time with 0 KB JS. React 18 + shadcn/ui
  are restricted to focused islands (`SearchModal`, `DPWHTable`, `StatsCharts`,
  `LiveStatusBar`, `CivicFactPopover`, `ServiceFaqAccordion`) with explicit
  hydration (`client:load`, `client:visible`, `client:idle`). Never wrap a page
  in a React root or add shadcn primitives to static reading pages. Keep
  primitives minimal in `src/core/islands/ui/`.
- **Static bilingual contract.** Every route has an English version (`/`) and a
  mirrored `/fil/...` static route with localized `<html lang>`, title, canonical,
  and `hreflang` alternates. A tiny inline `?lang=fil` bridge redirects legacy
  bookmarks and stores preference in `localStorage` (`portal-lang`); the header
  `EN | FIL` toggle is static `<a href>` links. Missing Filipino copy falls back
  cleanly to English with an explicit translation-missing indicator — never
  fabricate Filipino copy. Search indexes both English and Filipino fields.
- **License contract.** Source code is **MIT**; compiled civic content and data
  are **Public Domain (CC0 1.0)**. Third-party PDFs, documents, and marks retain
  their original owners' rights. There is **no analytics or tracking** anywhere
  in the site.
- **Honest states and accessibility.** Frame accessibility honestly as *working
  toward WCAG 2.1 Level AA* (no unverified conformance badge). Live weather and
  exchange-rate queries show explicit `Loading…`, timestamped `Live`, and
  `Unavailable` + `Retry` states — never silent fallback values. Author metadata
  is `BetterBagac Volunteers` from `src/site/municipality.config.ts`.

## Commands & Verification Baseline

- Package manager: `pnpm` only. Node 20+. Path aliases as above.
- Commands:

```sh
pnpm dev      # Astro dev server on http://localhost:4321
pnpm build    # astro check && astro build (static dist/)
pnpm preview  # preview the production build
pnpm test     # Vitest run (unit, schema, island, dist/ audit)
pnpm lint     # Biome check (lint + format)
pnpm fix      # Biome check --write (autofix)
```

- Baseline: `pnpm lint` reports **0 errors and 0 warnings**, and `pnpm test`
  passes all tests across 11 files (including `tests/build/dist-audit.test.ts`).
- Before finishing, run:

```sh
ASTRO_TELEMETRY_DISABLED=1 pnpm build && pnpm test && pnpm lint
```

The `dist/` audit requires a fresh build; it skips with a clear message telling
the runner to run `pnpm build` first if `dist/` is absent.
