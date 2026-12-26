# AGENTS.md

Operating guide for agents working in this repository. Read this file and the docs in the map below before changing anything.

## Repo Orientation & Document Map

BetterBagac (`betterbagac.org`) is an independent, volunteer-run portal for the Municipality of Bagac, Bataan. It is a Next.js 14 App Router / TypeScript / React 18 app written as our own product, not an official LGU system.

| Document | Purpose |
| --- | --- |
| `AGENTS.md` | Agent operating rules: delegation, research protocol, non-negotiables, commands, and human-review guardrails. |
| `PRODUCT.md` | Product purpose, users, capabilities, constraints, evidence, and product principles. |
| `DESIGN.md` | Design system: brand direction, tokens, typography, layout, components, and visual rules. |
| `ARCHITECTURE.md` | Verified code/runtime architecture: rendering, routes, data sources, i18n, live queries, CSS layers, dead files, and boundaries. |
| `PROJECT.md` | Working notes: own-product decisions, two-host boundaries, upstream status, backlog, and stack plan. |

## Delegation

- Executor: delegate-dsh
- Model overlay: ~/.dsh/models/deepseek-v4.1-flash.yml
- Delegate for: implementation plans, non-trivial edits/refactors, test-fix loops, and read-only diff/QA reviews (roles: general implementation, documentation sync, code review)
- Keep native: planning, architecture, final git diff and build/lint verification, browser/visual inspection, live government-information web research (Gemini/Antigravity search_web and browser subagent), and Impeccable visual/asset agents (.github/agents/impeccable-*.agent.md)
- Role rule: when delegating a project role (e.g., .agents/agents/<role>.md), instruct the executor to follow that role file directly and not delegate or invoke subagents.

## Government Information Research Protocol

- Keep live web research for Philippine government/LGU data native to Gemini/Antigravity (`search_web` + browser subagent); never delegate live civic fact-finding to dsh.
- Primary authoritative sources for Bagac, Bataan:
  - `bagac.gov.ph` — including Citizens Charter, Transparency Seal, Contact Us, and Sangguniang Bayan pages.
  - PSA (Philippine Statistics Authority).
  - BLGF (Bureau of Local Government Finance).
  - DPWH Transparency Portal.
  - DTI-CMCI (Cities and Municipalities Competitiveness Index).
  - `ordinances.ph`.
  - 1Bataan Sangguniang Panlalawigan session reports.
- Strict verification rule: every figure, fee, office detail, ordinance, or project record must cite a primary source URL and retrieval/as-of date. Never invent or guess missing steps, fees, office hours, counts, or Filipino legal translations — omit the fact or mark the page partial instead.

## Non-Negotiable Rules

- **Independent volunteer-run portal.** This is not an official LGU website. Attribute LGU channels (phone, email, hours, addresses) to the Municipality, never as the project's own. The project inbox is `volunteer@betterbagac.org`.
- **Two-host boundary.** `betterbagac.org` is this repository. `transparency.betterbagac.org` is a separate config-only fork of `bettergovph/transparency-portal`. Never merge the two or port its code here.
- **Own product, dormant upstream.** Upstream `BetterSolano/bettersolano` (`react-typescript`) has been dormant since 2026-01-30. Treat this as our own product; upstream is inspiration only, not a sync target.
- **Own-style layer.** Keep branding, copy, and tokens in `src/data/site.config.ts`, `public/assets/css/theme.local.css`, `src/data/i18n/`, and `src/data/*.ts(x)`. Keep template components generic and replaceable.
- **Service catalogs guardrail.** `src/data/services.json`, `src/data/categoriesContent.ts`, and `src/data/serviceDetailsContent.ts` are three parallel files that currently drift (see `ARCHITECTURE.md`). Three authored slugs are orphaned duplicates not present in the catalog: `mswdo`, `municipal-civil-registrar`, `municipal-general-services`. Never add `.html` URLs. Internal routes are `/service-details/<slug>`, and the 5 Filipizen billing URLs open in a new tab.
- **Bilingual contract.** Use the custom `LanguageContext` (not i18next) and supply English + Filipino copy via `src/data/i18n/`. Known exceptions to preserve until fixed: English-only legal bodies (`/terms`, `/privacy`), English-only `src/app/sitemap/page.tsx`, 29 catalog entries still missing Filipino translations, and English-only search indexing (Filipino catalog copy is applied only when rendering results).

## Commands & Verification Baseline

- Package manager: `pnpm` only. Node 20+. Path alias: `@/` → `src/`.
- Commands:

```sh
pnpm dev    # Next.js dev server on http://localhost:3000
pnpm build  # Next.js production build
pnpm lint   # Biome check (lint + format)
pnpm fix    # Biome check --write (autofix)
```

- No test runner or CI workflows exist yet.
- `pnpm lint` currently has a pre-existing baseline of **12 errors and 10 warnings**. Do not introduce new errors or warnings. Always run `pnpm build` and `pnpm lint` before finishing.

## Human-Review Guardrails (Do Not Auto-Fix by Guessing)

These are known conflicts that require a human decision, not a guess:

- **License contradiction:** `src/app/terms/page.tsx` says content is public domain / no attribution required, while `src/data/site.config.ts` and `src/components/layout/Footer.tsx` state `MIT | CC BY 4.0`.
- **Privacy analytics claim:** `src/app/privacy/page.tsx` says Google Analytics is active, but no analytics exists in the code.
- **Accessibility conformance wording:** `src/app/accessibility/page.tsx` displays a WCAG 2.1 Level AA badge while also noting ongoing work/limitations.
- **Upstream author metadata:** `src/app/layout.tsx` still declares `"Ramon Logan Jr."` as author.
