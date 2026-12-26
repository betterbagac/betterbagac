# Agent instructions

Start with `AGENTS.md` for delegation, government research protocol, non-negotiables,
verification baseline, and human-review guardrails. Also read `PRODUCT.md` (product purpose and
evidence), `DESIGN.md` (visual system and tokens), and `ARCHITECTURE.md` (verified routes, data
flow, i18n, live queries, and dead files) before making changes.

## Core non-negotiables

- **This is our own product.** Upstream (`BetterSolano/bettersolano`, `react-typescript` branch)
  is dormant since 2026-01-30. Never spend effort syncing from upstream; use it for inspiration
  only.
- **`transparency.betterbagac.org` is not this repo.** It is a separate config-only fork of
  `bettergovph/transparency-portal`. Do not port its code here or merge the two.
- **Stay independent and honest.** This is a volunteer-run portal, not an official LGU website.
  Attribute LGU channels to the Municipality; the project inbox is `volunteer@betterbagac.org`.
- **Style belongs in data, not templates.** Put branding, copy, and tokens in
  `src/data/site.config.ts`, `public/assets/css/theme.local.css`, `src/data/i18n/`, and
  `src/data/*.ts(x)`. Keep `src/components/` and `src/app/` generic and replaceable.
- **Bilingual by default.** Every user-visible string goes through the custom
  `LanguageContext` and `src/data/i18n/` with English and Filipino values. Known exceptions
  (English-only legal bodies, `src/app/sitemap/page.tsx`, 29 missing catalog translations, and
  search indexing) are documented in `AGENTS.md` / `ARCHITECTURE.md`.
- **Service routes are internal.** `services.json.url` is either `/service-details/<slug>` or,
  for the 5 Filipizen billing pages, an absolute URL that opens in a new tab. Never add a `.html`
  path. Never invent steps, fees, office hours, counts, or Filipino legal translations; omit or
  mark partial instead.
- **Service catalog drift is real.** `services.json`, `categoriesContent.ts`, and
  `serviceDetailsContent.ts` are parallel files; see `ARCHITECTURE.md` before editing them.

## Checks before finishing

```sh
pnpm build
pnpm lint    # Biome; current baseline is 12 errors and 10 warnings — do not add more
```

## Conventions

- pnpm only. Node 20+.
- Biome for lint and format (`pnpm fix` to autofix).
- Path alias `@/` → `src/`.
- No test runner or CI workflows exist yet.
