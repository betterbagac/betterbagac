# Phase 2: Local Dev-Only `/_review` Staging Workbench Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local dev-only `/_review` staging workbench and `/_review/api/*` endpoints so maintainers can inspect provenance, diff Current vs. Proposed records, edit inline with live Zod validation, and approve or reject candidate files staged in `src/site/content/_staging/` — with zero bytes emitted to production `dist/`.

**Architecture:** A dev-only Astro integration (`src/core/review/integration.ts`) registered in `astro.config.mjs` injects `/_review` (`ReviewPage.astro` + `ReviewWorkbench.tsx` React island) and mounts a loopback-guarded Vite `configureServer` middleware at `/_review/api/*` strictly when `command === "dev"`. All staging schema parsing, 9-collection Zod validation, path-traversal protection, line-by-line LCS diffing, and atomic file operations live in municipality-agnostic modules under `src/core/review/`.

**Tech Stack:** Astro 5 (`output: "static"`), Tailwind CSS v4, TypeScript strict, React 18, existing Radix/shadcn UI primitives (`@core/islands/ui/*`), `lucide-react`, `zod`, `js-yaml`, Vitest + Testing Library, Biome.

**Spec:** [docs/superpowers/specs/2026-12-28-phase2-review-workbench-design.md](file:///Users/jmrecondo/Documents/projects/betterbagac/docs/superpowers/specs/2026-12-28-phase2-review-workbench-design.md)

## Global Constraints

- **Zero new runtime dependencies:** Use only packages already in `package.json` (`zod`, `js-yaml`, `react`, `@radix-ui/*`, `lucide-react`, Node built-ins).
- **100% static production build:** Keep `output: "static"` in `astro.config.mjs` with no SSR adapter; `/_review` and `_staging` must produce zero files in `dist/` and zero entries in `sitemap-index.xml`.
- **Strict `src/core/` isolation:** Zero occurrences of `Bagac`, `betterbagac.org`, `#9A3D24`, `#F6F1E7`, `#EAE0CE`, or `#2B1D14` anywhere in `src/core/review/` (enforced by `tests/core/modularity-isolation.test.ts`).
- **Impeccable Craft Floor:** No eyebrow/kicker labels above headings, no `border-l-4` side stripes, `>=12px` functional UI text, `lucide-react` icons, `>=44px` interactive targets, `2px` focus rings, zero resting card shadows.
- **Loopback-only by default:** Reject non-loopback requests (`127.0.0.1` / `::1` / `::ffff:127.0.0.1`) and non-localhost `Host`/`Origin` headers on `/_review` and `/_review/api/*` with `403`, unless `process.env.REVIEW_ALLOW_LAN === "1"`.
- **Verification baseline:** `ASTRO_TELEMETRY_DISABLED=1 pnpm build && pnpm test && pnpm lint` must pass with 0 errors and 0 warnings.

## Review Focus

1. **LAN / cross-origin write attempt when `pnpm dev` runs with `--host`:** Non-loopback `remoteAddress` or cross-origin `Origin` on `POST /_review/api/approve` returns `403` without touching disk unless `REVIEW_ALLOW_LAN=1` (pinned in Task 4).
2. **Malformed YAML/JSON or corrupt envelope in `src/site/content/_staging/`:** One broken file must not crash `GET /_review/api/candidates`; it appears in the queue with `parseError` so the maintainer can inspect and **Reject** it (pinned in Task 3 and Task 5).
3. **Path traversal or symlink escape (`../`, absolute path, or symlink escaping `src/site/content/`):** Rejected before any file read or write (pinned in Task 1 and Task 3).
4. **Approving an edited payload that fails Zod validation (e.g., missing `retrievedAt` on `primary-official` or `.html` `externalUrl`):** Returns `422` with structured field errors, leaving both target and staged files untouched (pinned in Task 3 and Task 4).
5. **Production build leakage (`pnpm build`):** Zero `_review` or `_staging` files in `dist/` and zero `/_review` URLs in `dist/sitemap-index.xml` (pinned in Task 4).

---

### Task 1: Collection Schema Registry & Envelope Staging Schema

**Files:**
- Create: `src/core/review/collections.ts`
- Create: `src/core/review/staging-schema.ts`
- Test: `tests/core/review/staging-schema.test.ts`

**Interfaces:**
- Consumes: `CategorySchema`, `DpwhDatasetSchema`, `FinanceSchema`, `GovernmentSchema`, `HistorySchema`, `LegislativeSchema`, `NewsSchema`, `ServiceSchema`, `StatisticsSchema` from `@core/schemas/collections`; `ProvenanceSchema`, `type Provenance` from `@core/schemas/provenance`.
- Produces:
  - From `src/core/review/collections.ts`:
    - `REVIEW_COLLECTIONS: readonly ["categories", "services", "finance", "dpwh", "statistics", "legislative", "news", "government", "history"]`
    - `type ReviewCollection = (typeof REVIEW_COLLECTIONS)[number]`
    - `type TargetFormat = "yaml" | "json"`
    - `COLLECTION_SCHEMAS: Record<ReviewCollection, z.ZodTypeAny>`
    - `parseTargetPath(target: string): { ok: true; collection: ReviewCollection; relativePath: string; format: TargetFormat } | { ok: false; error: string }`
  - From `src/core/review/staging-schema.ts`:
    - `StagedCandidateEnvelopeSchema`
    - `type StagedCandidateEnvelope`
    - `resolveCandidateProvenance(envelope: StagedCandidateEnvelope): Provenance | null`

- [ ] **Step 1: Write the failing test in `tests/core/review/staging-schema.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import {
  COLLECTION_SCHEMAS,
  parseTargetPath,
  REVIEW_COLLECTIONS,
} from "@core/review/collections";
import {
  resolveCandidateProvenance,
  StagedCandidateEnvelopeSchema,
} from "@core/review/staging-schema";

describe("parseTargetPath", () => {
  it("accepts all 9 collection prefixes with yaml, yml, and json extensions", () => {
    expect(REVIEW_COLLECTIONS).toHaveLength(9);
    for (const collection of REVIEW_COLLECTIONS) {
      expect(COLLECTION_SCHEMAS[collection]).toBeDefined();
      const yamlRes = parseTargetPath(`${collection}/sample.yaml`);
      expect(yamlRes).toEqual({
        ok: true,
        collection,
        relativePath: `${collection}/sample.yaml`,
        format: "yaml",
      });
    }
    expect(parseTargetPath("dpwh/projects.json")).toEqual({
      ok: true,
      collection: "dpwh",
      relativePath: "dpwh/projects.json",
      format: "json",
    });
  });

  it("rejects traversal, absolute paths, backslashes, _staging, unknown collections, and non-data extensions", () => {
    for (const bad of [
      "../services/birth-certificate.yaml",
      "services/../finance/fy2024.yaml",
      "/services/birth-certificate.yaml",
      "services\\birth-certificate.yaml",
      "_staging/foo.yaml",
      "unknown/foo.yaml",
      "services/foo.ts",
      "services/",
    ]) {
      expect(parseTargetPath(bad).ok, `expected "${bad}" to fail`).toBe(false);
    }
  });
});

describe("StagedCandidateEnvelopeSchema & provenance resolution", () => {
  const validProvenance = {
    sourceName: "Citizens Charter 2026",
    sourceUrl: "https://example.gov.ph/charter",
    sourceTier: "primary-official" as const,
    retrievedAt: "2026-12-28",
    excerpt: "Fee: PHP 100",
  };

  it("accepts an envelope with explicit provenance and payload", () => {
    const parsed = StagedCandidateEnvelopeSchema.safeParse({
      target: "categories/certificates.yaml",
      stagedBy: "research-agent",
      stagedAt: "2026-12-28",
      notes: "Verified label",
      provenance: validProvenance,
      payload: { name: { en: "Certificates" }, description: { en: "Civil records" } },
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(resolveCandidateProvenance(parsed.data)).toEqual(validProvenance);
    }
  });

  it("falls back to payload.provenance when envelope.provenance is omitted", () => {
    const parsed = StagedCandidateEnvelopeSchema.safeParse({
      target: "services/birth-certificate.yaml",
      payload: { slug: "birth-certificate", provenance: validProvenance },
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(resolveCandidateProvenance(parsed.data)).toEqual(validProvenance);
    }
  });

  it("rejects an envelope when neither envelope.provenance nor valid payload.provenance is present", () => {
    const parsed = StagedCandidateEnvelopeSchema.safeParse({
      target: "categories/certificates.yaml",
      payload: { name: { en: "Certificates" }, description: { en: "Civil records" } },
    });
    expect(parsed.success).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test tests/core/review/staging-schema.test.ts`
Expected: FAIL (modules `@core/review/collections` and `@core/review/staging-schema` not found).

- [ ] **Step 3: Implement `src/core/review/collections.ts` and `src/core/review/staging-schema.ts`**

- In `src/core/review/collections.ts`:
  - Export `REVIEW_COLLECTIONS`, `ReviewCollection`, `TargetFormat`, `COLLECTION_SCHEMAS` (mapping each of the 9 collection names to its Zod schema from `@core/schemas/collections`), and `parseTargetPath(target: string)`.
  - `parseTargetPath` rejects empty strings, leading `/`, backslashes, any `.` or `..` path segment, unknown collection prefixes, or extensions other than `.yaml`, `.yml`, `.json`. Returns `format: "json"` for `.json` and `"yaml"` for `.yaml`/`.yml`.
- In `src/core/review/staging-schema.ts`:
  - Export `StagedCandidateEnvelopeSchema` with fields `target` (validated via `parseTargetPath`), optional `stagedBy`, optional `stagedAt`, optional `notes`, optional `provenance: ProvenanceSchema`, and `payload: z.record(z.string(), z.unknown())`.
  - In `.superRefine(...)`, if `value.provenance` is absent, check `ProvenanceSchema.safeParse(value.payload.provenance)`; if that fails, add a Zod issue at path `["provenance"]` explaining that `provenance` is required on the envelope when `payload.provenance` is absent or invalid.
  - Export `resolveCandidateProvenance(envelope)` returning `envelope.provenance ?? (parsed payload.provenance) ?? null`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test tests/core/review/staging-schema.test.ts`
Expected: PASS (all 5 tests).

- [ ] **Step 5: Commit**

```bash
git add src/core/review/collections.ts src/core/review/staging-schema.ts tests/core/review/staging-schema.test.ts
git commit -m "feat(review): add collection schema registry and staging envelope schema"
```

---

### Task 2: Pure TypeScript Line-by-Line LCS Diff Engine

**Files:**
- Create: `src/core/review/diff.ts`
- Test: `tests/core/review/diff.test.ts`

**Interfaces:**
- Consumes: none (pure TypeScript).
- Produces:
  - `type DiffLineKind = "unchanged" | "added" | "removed"`
  - `interface DiffLine { kind: DiffLineKind; text: string; oldLineNumber: number | null; newLineNumber: number | null }`
  - `interface DiffResult { lines: DiffLine[]; added: number; removed: number; unchanged: number; isIdentical: boolean }`
  - `computeLineDiff(currentText: string, proposedText: string): DiffResult`

- [ ] **Step 1: Write the failing test in `tests/core/review/diff.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { computeLineDiff } from "@core/review/diff";

describe("computeLineDiff", () => {
  it("marks all lines as added when currentText is empty (new file)", () => {
    const res = computeLineDiff("", "a: 1\nb: 2\n");
    expect(res.isIdentical).toBe(false);
    expect(res.added).toBe(2);
    expect(res.removed).toBe(0);
    expect(res.lines).toEqual([
      { kind: "added", text: "a: 1", oldLineNumber: null, newLineNumber: 1 },
      { kind: "added", text: "b: 2", oldLineNumber: null, newLineNumber: 2 },
    ]);
  });

  it("reports isIdentical when contents match (ignoring CRLF vs LF)", () => {
    const res = computeLineDiff("a: 1\r\nb: 2\r\n", "a: 1\nb: 2\n");
    expect(res.isIdentical).toBe(true);
    expect(res.added).toBe(0);
    expect(res.removed).toBe(0);
    expect(res.unchanged).toBe(2);
  });

  it("computes minimal removed and added lines with accurate line numbers", () => {
    const res = computeLineDiff("a: 1\nfee: 50\nc: 3\n", "a: 1\nfee: 100\nc: 3\nd: 4\n");
    expect(res.isIdentical).toBe(false);
    expect(res.unchanged).toBe(2);
    expect(res.removed).toBe(1);
    expect(res.added).toBe(2);
    expect(res.lines).toEqual([
      { kind: "unchanged", text: "a: 1", oldLineNumber: 1, newLineNumber: 1 },
      { kind: "removed", text: "fee: 50", oldLineNumber: 2, newLineNumber: null },
      { kind: "added", text: "fee: 100", oldLineNumber: null, newLineNumber: 2 },
      { kind: "unchanged", text: "c: 3", oldLineNumber: 3, newLineNumber: 3 },
      { kind: "added", text: "d: 4", oldLineNumber: null, newLineNumber: 4 },
    ]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test tests/core/review/diff.test.ts`
Expected: FAIL (module `@core/review/diff` not found).

- [ ] **Step 3: Implement `src/core/review/diff.ts`**

- Normalize `\r\n` to `\n`, strip a single trailing `\n` before splitting (empty string → `[]`).
- Trim shared prefix and suffix lines first (keeps large files like `dpwh/projects.json` fast), then run standard DP LCS on the differing middle window (if `m * n > 2_000_000`, fall back cleanly to emitting removed then added for the middle window so memory never spikes).
- Return `{ lines, added, removed, unchanged, isIdentical: added === 0 && removed === 0 }`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test tests/core/review/diff.test.ts`
Expected: PASS (all 3 tests).

- [ ] **Step 5: Commit**

```bash
git add src/core/review/diff.ts tests/core/review/diff.test.ts
git commit -m "feat(review): add pure TypeScript line-by-line LCS diff engine"
```

---

### Task 3: Filesystem Operations, Formatting & Path Safety

**Files:**
- Create: `src/core/review/fs-ops.ts`
- Create: `src/site/content/_staging/.gitkeep`
- Test: `tests/core/review/fs-ops.test.ts`

**Interfaces:**
- Consumes: `COLLECTION_SCHEMAS`, `parseTargetPath`, `type ReviewCollection`, `type TargetFormat` from `./collections`; `StagedCandidateEnvelopeSchema`, `resolveCandidateProvenance` from `./staging-schema`; `computeLineDiff`, `type DiffResult` from `./diff`; `type Provenance` from `@core/schemas/provenance`.
- Produces:
  - `interface ValidationIssue { path: string; message: string }`
  - `interface ValidationResult { valid: boolean; errors: ValidationIssue[]; parsed?: unknown }`
  - `interface StagedCandidateSummary { filename: string; target: string | null; collection: ReviewCollection | null; format: TargetFormat | null; isNew: boolean; provenance: Provenance | null; notes: string | null; stagedBy: string | null; stagedAt: string | null; currentText: string; proposedText: string; diff: DiffResult; validation: ValidationResult; parseError: string | null }`
  - `resolveSafeTargetPath(contentRoot: string, target: string): { ok: true; absolutePath: string; collection: ReviewCollection; relativePath: string; format: TargetFormat } | { ok: false; error: string }`
  - `resolveSafeStagingFile(stagingDir: string, filename: string): { ok: true; absolutePath: string } | { ok: false; error: string }`
  - `serializePayload(data: unknown, format: TargetFormat): string`
  - `validatePayloadText(contentRoot: string, target: string, rawText: string): { ok: true; validation: ValidationResult; diff: DiffResult; currentText: string } | { ok: false; error: string }`
  - `listStagedCandidates(stagingDir: string, contentRoot: string): StagedCandidateSummary[]`
  - `approveStagedCandidate(stagingDir: string, contentRoot: string, filename: string, target: string, rawText: string): { ok: true; writtenPath: string; deletedFilename: string } | { ok: false; status: 400 | 404 | 422; error: string; errors?: ValidationIssue[] }`
  - `rejectStagedCandidate(stagingDir: string, filename: string): { ok: true; deletedFilename: string } | { ok: false; status: 400 | 404; error: string }`

- [ ] **Step 1: Write the failing test in `tests/core/review/fs-ops.test.ts`**

Write tests using `mkdtempSync` in `os.tmpdir()` (cleaned up in `afterEach`) covering:
1. `listStagedCandidates` returns an empty array when `_staging/` is missing or contains only `.gitkeep`.
2. `listStagedCandidates` parses valid YAML and JSON envelopes, computes `isNew`, `currentText`, `proposedText`, `diff`, and `validation.valid === true`.
3. **Malformed staged file resilience:** a corrupt YAML file in `_staging/` does not crash `listStagedCandidates`; it appears with `parseError` non-null, `validation.valid === false`, and `proposedText` containing the raw file text, and can be removed via `rejectStagedCandidate`.
4. **Path traversal & symlink escape:** `resolveSafeTargetPath` rejects `../escape.yaml` and rejects a symlink inside `<contentRoot>/services/` pointing outside `<contentRoot>`. `resolveSafeStagingFile` rejects `../secret.yaml` and `sub/file.yaml`.
5. **Approve & Write (valid YAML & JSON):** writes formatted YAML (`js-yaml`) or 2-space JSON with trailing newline to `<contentRoot>/<target>` and deletes the staged file from `_staging/`.
6. **Approve & Write (invalid payload):** returns `{ ok: false, status: 422, errors: [...] }` when `payload` fails Zod validation (e.g., `primary-official` missing `retrievedAt`, or `.html` `externalUrl`), leaving both target file and staged file untouched.
7. **Reject:** deletes only the specified staged file and returns `404` if it does not exist.

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test tests/core/review/fs-ops.test.ts`
Expected: FAIL (module `@core/review/fs-ops` not found).

- [ ] **Step 3: Implement `src/core/review/fs-ops.ts` and create `src/site/content/_staging/.gitkeep`**

- In `resolveSafeTargetPath(contentRoot, target)`:
  - Validate via `parseTargetPath(target)`.
  - Resolve `realRoot = realpathSync(contentRoot)` (if `contentRoot` exists).
  - Resolve `candidatePath = resolve(realRoot, parsed.relativePath)` and verify `candidatePath.startsWith(`${realRoot}${sep}`)`.
  - Walk up to the nearest existing ancestor of `candidatePath` and verify `realpathSync(ancestor)` is still within `realRoot` (blocks symlinked collection subdirectories escaping `contentRoot`); if `candidatePath` itself exists, verify `lstatSync(candidatePath).isSymbolicLink()` is `false`.
- In `resolveSafeStagingFile(stagingDir, filename)`:
  - Reject if `filename` contains `/`, `\\`, `..`, or doesn't end in `.yaml`/`.yml`/`.json` (also reject `.gitkeep`).
  - Verify `realpathSync` of `stagingDir` and `lstatSync` of target file (not a symlink).
- In `serializePayload(data, format)`:
  - `"json"` → `${JSON.stringify(data, null, 2)}\n`.
  - `"yaml"` → `yaml.dump(data, { lineWidth: 100, noRefs: true })` (ensuring single trailing `\n`).
- In `approveStagedCandidate`:
  - Verify staged file exists (`404` if not), verify safe target path (`400` if not), parse + validate `rawText` against `COLLECTION_SCHEMAS[collection]` (`422` with mapped Zod `ValidationIssue[]` if invalid).
  - Write formatted serialized output atomically (write to sibling `.tmp-<pid>-<timestamp>` file, then `renameSync` over target, creating parent directory if needed), then `unlinkSync` staged file.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test tests/core/review/fs-ops.test.ts`
Expected: PASS (all 7 tests).

- [ ] **Step 5: Commit**

```bash
git add src/core/review/fs-ops.ts src/site/content/_staging/.gitkeep tests/core/review/fs-ops.test.ts
git commit -m "feat(review): add safe staging filesystem operations and atomic approve/reject"
```

---

### Task 4: Dev-Only Astro Integration, Loopback-Guarded Vite Middleware & `dist/` Audit Guard

**Files:**
- Create: `src/core/review/api-middleware.ts`
- Create: `src/core/review/integration.ts`
- Modify: `astro.config.mjs`
- Modify: `tests/build/dist-audit.test.ts`
- Test: `tests/core/review/api-middleware.test.ts`

**Interfaces:**
- Consumes: `listStagedCandidates`, `validatePayloadText`, `approveStagedCandidate`, `rejectStagedCandidate` from `./fs-ops`.
- Produces:
  - From `src/core/review/api-middleware.ts`:
    - `interface ReviewMiddlewareOptions { contentRoot: string; stagingDir: string; allowLan?: boolean; maxBodyBytes?: number }`
    - `isLoopbackRequest(req: IncomingMessage, allowLan: boolean): boolean`
    - `createReviewApiMiddleware(options: ReviewMiddlewareOptions): Connect.NextHandleFunction`
  - From `src/core/review/integration.ts`:
    - `reviewWorkbenchIntegration(options?: { contentRoot?: string; stagingDir?: string }): AstroIntegration`

- [ ] **Step 1: Write the failing test in `tests/core/review/api-middleware.test.ts`**

Write tests using mock `IncomingMessage` (Readable stream + `socket.remoteAddress` + `headers`) and mock `ServerResponse` (capturing `statusCode`, headers, and JSON body) against a temp dir:
1. **Loopback guard (`403`):**
   - Rejects `GET /_review/api/candidates` from `remoteAddress: "192.168.1.42"` with `403` when `allowLan` is `false`.
   - Rejects `POST /_review/api/approve` from `127.0.0.1` with cross-origin `Origin: "https://evil.example"` with `403` without touching disk.
   - Allows `192.168.1.42` when `allowLan: true` (`REVIEW_ALLOW_LAN=1`).
   - Also rejects non-loopback `GET /_review` with `403` when `allowLan` is `false`.
2. **Body size limit (`413`):** Rejects `POST /_review/api/validate` exceeding `maxBodyBytes` (e.g., 1024 bytes in test) with `413`.
3. **API endpoints happy & error paths:**
   - `GET /_review/api/candidates` returns `200` with `{ candidates: [...] }`.
   - `POST /_review/api/validate` returns `200` with `{ valid, errors, diff }`.
   - `POST /_review/api/approve` with invalid payload returns `422` and leaves files untouched; with valid payload returns `200` `{ ok: true, writtenPath, deletedFilename }`, writes target file, and deletes staged file.
   - `POST /_review/api/reject` deletes staged file and returns `200` `{ ok: true, deletedFilename }`.
4. **Non-matching routes:** Passes through (`next()`) for unrelated paths like `/services`.

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test tests/core/review/api-middleware.test.ts`
Expected: FAIL (module `@core/review/api-middleware` not found).

- [ ] **Step 3: Implement `src/core/review/api-middleware.ts`, `src/core/review/integration.ts`, wire `astro.config.mjs`, and add `dist/` audit assertion**

- In `src/core/review/api-middleware.ts`:
  - `isLoopbackRequest(req, allowLan)`: returns `true` immediately if `allowLan` is `true`. Otherwise verifies `req.socket?.remoteAddress` is in `["127.0.0.1", "::1", "::ffff:127.0.0.1"]`, `Host` header hostname is `localhost`, `127.0.0.1`, or `[::1]`, and if `Origin` header is present (required on `POST` if sent by browsers; if present on any method), its parsed hostname is also `localhost`, `127.0.0.1`, or `[::1]`.
  - Middleware intercepts `/_review` (exact or `/_review/`): enforces `isLoopbackRequest`, returning `403` plain text/JSON if blocked, else `next()` so Astro renders the page.
  - Middleware intercepts `/_review/api/*`: enforces `isLoopbackRequest` (`403`), enforces `maxBodyBytes` (default `2 * 1024 * 1024`, returning `413`), parses JSON (`400` on invalid JSON), dispatches to `fs-ops` functions, and responds with `Content-Type: application/json; charset=utf-8`.
- In `src/core/review/integration.ts`:
  - Exports `reviewWorkbenchIntegration(options?)` returning an `AstroIntegration` named `"betterportal-review-workbench"`.
  - In `hooks["astro:config:setup"]`: if `command !== "dev"`, return immediately (no route injected, no Vite plugin registered).
  - When `command === "dev"`:
    - Call `injectRoute({ pattern: "/_review", entrypoint: "./src/core/review/ReviewPage.astro" })`.
    - Call `updateConfig({ vite: { plugins: [{ name: "review-workbench-api", configureServer(server) { server.middlewares.use(createReviewApiMiddleware({ contentRoot, stagingDir, allowLan: process.env.REVIEW_ALLOW_LAN === "1" })); } }] } })`.
- In `astro.config.mjs`: import and add `reviewWorkbenchIntegration()` to `integrations`.
- In `tests/build/dist-audit.test.ts`: add an `it("excludes dev-only /_review and _staging artifacts from dist/ and sitemap", ...)` test asserting no file in `walk(DIST_DIR)` contains `_review` or `_staging` in its relative path and no sitemap XML references `/_review`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm test tests/core/review/api-middleware.test.ts`
Expected: PASS (all middleware tests).

- [ ] **Step 5: Commit**

```bash
git add src/core/review/api-middleware.ts src/core/review/integration.ts astro.config.mjs tests/core/review/api-middleware.test.ts tests/build/dist-audit.test.ts
git commit -m "feat(review): add dev-only Astro integration, loopback-guarded API middleware, and dist guard"
```

---

### Task 5: Workbench Page, React Island UI, Component Tests & Docs Sync

**Files:**
- Create: `src/core/review/ReviewPage.astro`
- Create: `src/core/review/ReviewWorkbench.tsx`
- Test: `tests/islands/review-workbench.test.tsx`
- Modify: `PROJECT.md`
- Modify: `ARCHITECTURE.md`

**Interfaces:**
- Consumes: `/_review/api/candidates`, `/_review/api/validate`, `/_review/api/approve`, `/_review/api/reject` JSON contracts from Task 4; `type StagedCandidateSummary`, `type DiffLine`, `type ValidationIssue` from `./fs-ops` and `./diff`; `@core/islands/ui/badge`, `@core/islands/ui/button`, `@core/islands/ui/dialog`, `@core/islands/ui/input`, `@core/islands/ui/tabs`; `lucide-react`.
- Produces:
  - `src/core/review/ReviewPage.astro` (dev-only route shell at `/_review`)
  - `src/core/review/ReviewWorkbench.tsx` (`export function ReviewWorkbench()`)

- [ ] **Step 1: Write the failing component test in `tests/islands/review-workbench.test.tsx`**

Use `// @vitest-environment jsdom` and mock `globalThis.fetch` to test:
1. **Empty state:** When `GET /_review/api/candidates` returns `{ candidates: [] }`, displays the empty-state heading and `src/site/content/_staging/` instructions.
2. **Queue & provenance rendering:** Displays candidate target path, `New`/`Update` badge, source tier badge, clickable `sourceUrl` (`target="_blank" rel="noopener noreferrer"`), quoted `excerpt`, `retrievedAt`, and `notes`; collection filter narrows the queue.
3. **Malformed candidate handling:** A candidate with `parseError` renders its error banner, disables **Approve & Write**, and still allows **Reject**.
4. **Live inline editor validation:** Switching to the **Editor** tab and editing text triggers `POST /_review/api/validate` (debounced), displays returned Zod field errors inline, and disables **Approve & Write** until valid.
5. **Approve & Write flow:** Clicking **Approve & Write** sends `POST /_review/api/approve` with `{ filename, target, rawText }`, removes the item from the queue, and shows a confirmation status banner with the written path.
6. **Reject confirmation flow:** Clicking **Reject** opens a confirmation dialog; confirming sends `POST /_review/api/reject` with `{ filename }` and removes the item from the queue.

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test tests/islands/review-workbench.test.tsx`
Expected: FAIL (`@core/review/ReviewWorkbench` not found).

- [ ] **Step 3: Implement `src/core/review/ReviewPage.astro` and `src/core/review/ReviewWorkbench.tsx`**

- In `src/core/review/ReviewPage.astro`:
  - Import `@/styles/global.css` and `ReviewWorkbench` from `./ReviewWorkbench`.
  - Render a clean HTML5 shell with `<meta name="robots" content="noindex, nofollow" />`, `<meta name="color-scheme" content="light dark" />`, the `portal-color-scheme` inline script matching `BaseLayout.astro`, `<title>Staging Review Workbench</title>` (no municipality literals), and `<main id="main-content"><ReviewWorkbench client:load /></main>`.
- In `src/core/review/ReviewWorkbench.tsx`:
  - Follow Plaza & Baldosa semantic tokens (`bg-ground`, `bg-band`, `bg-surface`, `text-ink`, `text-ink-muted`, `border-border`, `text-accent`, `text-status-ok`, `text-status-warn`, `text-status-alert`), `font-mono` for paths/dates/code, `3px`/`2px` radii, zero resting shadows, and all Impeccable Craft Floor rules (no eyebrow/kicker labels, no `border-l-4` side stripes, `>=12px` text, `>=44px` interactive targets, `lucide-react` icons, `2px` focus rings).
  - Master-detail layout:
    - Top bar: `<h1>Staging Review Workbench</h1>`, `Dev only` badge, pending count, Refresh button.
    - Left sidebar: search/filter input + collection `<select>` filter + candidate queue list.
    - Right detail pane:
      - Provenance & Notes card (target path, `New`/`Update` badge, source tier badge, publisher, `sourceUrl` external link, `retrievedAt`, quoted `excerpt`, `notes`).
      - Radix `Tabs`: **Diff** (side-by-side Current vs. Proposed on `lg:` collapsing to unified on smaller screens, with `+N / -M` counters) and **Editor** (monospace `<textarea>` with 300ms debounced `POST /_review/api/validate` and inline Zod error list).
      - Action bar: **Approve & Write** (disabled when `!validation.valid || parseError || busy`) and **Reject** (opens Radix `Dialog` confirmation).
      - Status banner for approve/reject/network outcomes.

- [ ] **Step 4: Run component tests and update docs**

Run: `pnpm test tests/islands/review-workbench.test.tsx`
Expected: PASS (all 6 tests).

Update `PROJECT.md` (Phase 2 `/_review` status) and `ARCHITECTURE.md` (Section `Architectural Boundaries & Phase 2`) to document the shipped dev-only integration, envelope format, and loopback guard.

- [ ] **Step 5: Run full verification suite**

Run: `ASTRO_TELEMETRY_DISABLED=1 pnpm build && pnpm test && pnpm lint`
Expected:
- `astro check && astro build` succeeds cleanly (0 errors, 204 HTML pages, zero `/_review` files in `dist/`).
- `pnpm test` passes all test suites including `tests/core/modularity-isolation.test.ts`, `tests/core/review/*`, `tests/islands/review-workbench.test.tsx`, and `tests/build/dist-audit.test.ts`.
- `pnpm lint` reports 0 errors and 0 warnings.

- [ ] **Step 6: Commit**

```bash
git add src/core/review/ReviewPage.astro src/core/review/ReviewWorkbench.tsx tests/islands/review-workbench.test.tsx PROJECT.md ARCHITECTURE.md
git commit -m "feat(review): add dev-only /_review workbench UI, tests, and docs"
```
