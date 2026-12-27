# Phase 2 Design — Local Dev-Only `/_review` Staging Workbench

**Date:** 2026-12-28
**Branch:** `feat/phase2-review-workbench` (branched from `feat/astro-plaza-baldosa`)
**Status:** Approved

---

## 1. Intent & Why

BetterBagac's civic data is gathered through AI-assisted research sessions and scripts from official portals, verified LGU social channels, news/civic reporting, and historical archives. Per `AGENTS.md` and `PRODUCT.md`, scraped or AI-gathered records must **never** land directly in production content without human verification.

Phase 2 builds the local dev-only `/_review` staging workbench so a maintainer can inspect every candidate record staged in `src/site/content/_staging/`, verify its source URL and quoted excerpt, compare Current vs. Proposed content, edit inline with real-time Zod schema validation, and either **Approve & Write** (producing a clean `git diff` in `src/site/content/`) or **Reject** (discarding the candidate).

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Provide a dev-only `/_review` workbench and `/_review/api/*` endpoints running inside `pnpm dev` (`http://localhost:4321/_review`), with **zero bytes** emitted to production `dist/` builds.
- Support all 9 Astro Content Collections (`categories`, `services`, `finance`, `dpwh`, `statistics`, `legislative`, `news`, `government`, `history`) using their existing Zod schemas in `src/core/schemas/collections.ts`.
- Define a clean **envelope staging format** for `src/site/content/_staging/` that holds target path, provenance summary, optional reviewer notes, and the candidate payload without leaking staging metadata into published content files.
- Display provenance (`sourceTier`, `sourceName`, clickable `sourceUrl`, `retrievedAt`, `excerpt`, `notes`), a side-by-side **Current vs. Proposed** line diff, and a schema-validated whole-file inline editor.
- Enforce strict `src/core/` vs. `src/site/` isolation: all workbench logic and UI live in `src/core/review/` with zero municipality literals or Plaza & Baldosa hex literals.
- Add Vitest coverage for staging schema parsing, collection schema routing, path-traversal protection, line diffing, API handlers, and a `tests/build/dist-audit.test.ts` assertion verifying zero `_review` or `_staging` files exist in `dist/`.

### Non-Goals
- Production hosting, authentication, database storage, or multi-user review workflows (this is a local single-maintainer tool).
- Bespoke per-collection form builders or sub-row JSON patchers (whole-file schema-validated editing only).
- Triggering web scraping or AI research from inside `/_review`.
- Bilingual `/fil/_review` route (internal maintainer tool in English only).

### Anti-Goals
- Switching `astro.config.mjs` away from `output: "static"` or installing an SSR adapter (`@astrojs/node`, `@astrojs/vercel`).
- Allowing unvalidated payloads to be written to `src/site/content/` or allowing file writes outside the 9 allowlisted collection directories.
- Leaking `/_review` routes, APIs, or `_staging/` files into `dist/` or `sitemap-index.xml`.
- Breaking `tests/core/modularity-isolation.test.ts`, `tests/build/dist-audit.test.ts`, Biome (0 errors / 0 warnings), or Impeccable craft floor rules.

---

## 3. Constraints

- **Stack:** Astro 5 (`output: "static"`), Tailwind CSS v4, TypeScript strict, React 18, existing Radix/shadcn primitives (`button`, `badge`, `tabs`, `input`, `dialog`), `lucide-react`, `zod`, and `js-yaml` (all already installed; zero new runtime dependencies required).
- **Modularity boundary:** `src/core/review/` must contain no `"Bagac"`, `betterbagac.org`, or Plaza & Baldosa hex literals. Styling uses semantic CSS tokens from `src/site/theme.css`.
- **Filesystem & network safety:** Target paths must be strictly allowlisted to `<collection>/<subpath>.(yaml|yml|json)` under `src/site/content/`. Path traversal (`..`), absolute paths, writes to `_staging/`, and symlink escapes must be rejected. Because `package.json` runs `astro dev --host`, `/_review` and `/_review/api/*` enforce a **loopback-only guard** (`127.0.0.1` / `::1` / `::ffff:127.0.0.1` + `localhost` `Host`/`Origin` check on mutating requests) by default, with an opt-in `REVIEW_ALLOW_LAN=1` environment variable to allow LAN access when explicitly desired.
- **Verification baseline:** `ASTRO_TELEMETRY_DISABLED=1 pnpm build && pnpm test && pnpm lint` must pass with 0 errors and 0 warnings.

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs |
| --- | --- | --- |
| **A — Dev-only Astro Integration + Vite Middleware + React Island** *(Selected)* | Register `src/core/review/integration.ts` in `astro.config.mjs`. Only when `command === "dev"`, inject `/_review` via `injectRoute` and attach a Vite `configureServer` middleware for `/_review/api/*`. | Preserves `output: "static"` with no SSR adapter, runs at `localhost:4321/_review` inside `pnpm dev`, shares `theme.css` and `src/core/schemas/`, and guarantees zero trace in `dist/`. Slightly more Node HTTP boilerplate for the middleware than an Astro endpoint. |
| **B — Separate CLI Server (`pnpm review`)** | Standalone Node HTTP server on a second port (`localhost:4322`) outside Astro. | Zero coupling to `astro.config.mjs`, but requires a second terminal process, duplicates theme/bundling, and does not live at `/_review` as documented in `PROJECT.md` and `ARCHITECTURE.md`. |
| **C — Native `src/pages/_review/` with `prerender = false`** | Place Astro page and API endpoints directly in `src/pages/` guarded by `import.meta.env.DEV`. | Familiar Astro route authoring, **but** Astro 5 `output: "static"` rejects `prerender = false` during `pnpm build` without an SSR adapter, breaking the static build contract. |

**Decision:** **Approach A** was selected by the owner.

---

## 5. Architecture & Decided Design

### 5.1 Directory Layout

```text
src/core/review/
├── integration.ts          # Astro integration: dev-only injectRoute + Vite middleware
├── api-middleware.ts       # Node/Vite HTTP handlers for /_review/api/*
├── staging-schema.ts       # Zod schema for envelope files in _staging/
├── collections.ts          # Registry mapping 9 collection names → Zod schemas
├── fs-ops.ts               # Path safety, list/read/validate/approve/reject file ops
├── diff.ts                 # Pure TypeScript line-by-line LCS diff engine
├── ReviewPage.astro        # Dev-only page shell mounting the React workbench
└── ReviewWorkbench.tsx     # React island: queue sidebar, provenance card, diff, editor

src/site/content/_staging/
└── .gitkeep                # Staging folder for candidate envelope files (ignored by Content Collections)
```

`src/content.config.ts` only loads the 9 named collection directories, so `src/site/content/_staging/` is automatically ignored by Astro Content Collections. Staged files are **not** gitignored so maintainers may still optionally stage candidates in PRs when desired, while Approve/Reject deletes processed files locally to leave a clean `git diff`.

### 5.2 Envelope Staging Format

Each candidate file in `src/site/content/_staging/` is a `.yaml`, `.yml`, or `.json` file matching `StagedCandidateEnvelopeSchema`:

```yaml
target: services/birth-certificate.yaml   # Required: <collection>/<file>.(yaml|yml|json)
stagedBy: antigravity-research            # Optional: agent/script/human identifier
stagedAt: "2026-12-28"                    # Optional: ISO date or timestamp
notes: "Verified fees from 2026 Citizens Charter PDF p. 14."  # Optional reviewer notes (not written to target)
provenance:                               # Optional if payload.provenance is already present; required otherwise
  sourceName: "Municipality of Bagac Citizens Charter 2026"
  sourceUrl: "https://bagac.gov.ph/citizens-charter"
  sourceTier: primary-official
  retrievedAt: "2026-12-28"
  excerpt: "Certified True Copy of Birth Certificate: PHP 100.00, 15 minutes."
payload:                                  # Required: the complete target record object
  slug: birth-certificate
  categoryId: certificates
  # ...full record matching ServiceSchema...
```

**Rules:**
- `target` must match `^(categories|services|finance|dpwh|statistics|legislative|news|government|history)/[a-zA-Z0-9._/-]+\.(yaml|yml|json)$` with no `..` segments.
- `payload` is validated against `COLLECTION_SCHEMAS[collection]` (from `src/core/schemas/collections.ts`).
- **Provenance resolution:** The workbench displays `envelope.provenance` if provided, falling back to `payload.provenance` when present. If `envelope.provenance` is omitted and the target collection has no `provenance` field (e.g. `categories`), `envelope.provenance` is required so every staged item has reviewable source attribution.
- Malformed staged files (invalid YAML/JSON or invalid envelope) still appear in the queue with an explicit error badge and raw file preview + **Reject** button so a bad file never breaks the workbench.

### 5.3 Dev-Only Integration & API Contract

Registered in `astro.config.mjs`:

```ts
reviewWorkbenchIntegration({
  contentRoot: "src/site/content",
  stagingDir: "src/site/content/_staging",
})
```

- In `astro:config:setup`: returns immediately if `command !== "dev"`.
- In `dev`:
  1. Injects `/_review` pointing to `src/core/review/ReviewPage.astro`.
  2. Attaches Vite `configureServer` middleware enforcing the loopback-only guard (`127.0.0.1` / `::1` / `::ffff:127.0.0.1` + same-origin `localhost` `Host`/`Origin` check on `POST`, returning `403` otherwise unless `process.env.REVIEW_ALLOW_LAN === "1"`) and handling:
     - `GET /_review/api/candidates` — lists all staged files in `stagingDir`, returning for each: `filename`, `target`, `collection`, `format` (`yaml` | `json`), `isNew`, `provenance`, `notes`, `stagedBy`, `stagedAt`, `currentText` (empty string if new), `proposedText` (serialized `payload` in target format), `validation` (`{ valid, errors }`), and `parseError` (if envelope failed to parse).
     - `POST /_review/api/validate` — accepts `{ target, rawText }`, parses according to `target` extension (`.yaml`/`.yml` via `js-yaml`, `.json` via `JSON.parse`), validates against the collection Zod schema, computes line diff against current file on disk, and returns `{ valid, errors, diff }`.
     - `POST /_review/api/approve` — accepts `{ filename, target, rawText }`. Re-validates `rawText` against the target collection schema (refuses write with `422` if invalid), verifies target path safety (including symlink check), writes formatted content to `src/site/content/<target>`, deletes `stagingDir/<filename>`, and returns `{ ok: true, writtenPath, deletedFilename }`.
     - `POST /_review/api/reject` — accepts `{ filename }`. Verifies `filename` is a direct child inside `stagingDir`, deletes it, and returns `{ ok: true, deletedFilename }`.

### 5.4 Target Formatting & Cleanup
- **Format preservation:** `.yaml`/`.yml` targets serialize with `js-yaml` (`lineWidth: 100`, `noRefs: true`) and a trailing newline; `.json` targets serialize with `JSON.stringify(parsed, null, 2)` and a trailing newline.
- **Cleanup:** Both **Approve & Write** and **Reject** delete the processed file from `src/site/content/_staging/` so `git status` shows only the clean content file change (on Approve) or no changes (on Reject).

### 5.5 Workbench UI (`ReviewPage.astro` + `ReviewWorkbench.tsx`)
- Styled with Plaza & Baldosa semantic tokens (`--bg-ground`, `--bg-band`, `--bg-surface`, `--ink`, `--ink-muted`, `--border`, `--accent`, `--status-ok`, `--status-warn`, `--status-alert`), Inter Variable + IBM Plex Mono, `3px`/`2px` radii, and zero resting shadows on cards.
- **Impeccable Craft Floor compliance:** no eyebrow/kicker labels above headings, no `border-l-4` side stripes, `>=12px` functional text, `lucide-react` icons, `>=44px` touch targets, `2px` focus rings, and Radix `Dialog` confirmation before discarding on **Reject**.
- **Layout:**
  - Header bar with workbench title, dev-only badge, queue count, and Refresh button.
  - Left queue sidebar: filter by collection or validity status; each item shows target path, `New` / `Update` badge, source tier badge, and valid/invalid indicator.
  - Right detail workspace:
    1. **Provenance & Notes panel:** target path (monospace), `sourceTier` badge, `sourceName`, external link to `sourceUrl`, `retrievedAt`, quoted `excerpt`, and `notes`.
    2. **Diff / Editor Tabs (Radix `Tabs`):**
       - **Diff:** side-by-side Current vs. Proposed line diff (collapsing to unified on narrow viewports) with added/removed line counts.
       - **Editor:** monospace `<textarea>` editing the serialized `payload` with debounced `/_review/api/validate` checks displaying structured Zod errors (`path: message`) inline.
    3. **Action bar:** **Approve & Write** (disabled when invalid or saving) and **Reject** (opens confirmation dialog).
  - **Empty state:** when no files are in `_staging/`, displays clear instructions on where to place envelope files and the minimal schema structure.

---

## 6. What Is Left to the Builder

- Exact LCS line-diff algorithm implementation and unified-diff narrow-viewport layout details.
- Exact debounce interval for live editor validation, request body size cap (e.g., 2 MB), and status toast copy.
- Exact test fixture files inside `tests/core/review/` (using `mkdtempSync` temp directories so tests never mutate `src/site/content/`).
- Syncing `PROJECT.md` and `ARCHITECTURE.md` status notes once Phase 2 is implemented and verified.
