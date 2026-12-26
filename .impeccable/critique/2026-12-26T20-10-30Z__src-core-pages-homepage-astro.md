---
target: src/core/pages/HomePage.astro
total_score: 29
max_score: 40
na_heuristics: 
p0_count: 2
p1_count: 3
target_identity: "file:/Users/jmrecondo/Documents/projects/betterbagac/src/core/pages/HomePage.astro"
target_fingerprint: "sha256:11b050011c9018c9e300387dfd9a755f9821bd593d99e37e28c23b6d0a6d81b4"
target_path: /Users/jmrecondo/Documents/projects/betterbagac/src/core/pages/HomePage.astro
timestamp: 2026-12-26T20-10-30Z
slug: src-core-pages-homepage-astro
closed: true
---
Method: dual-agent (A: a82381b4-0dad-4b03-a68c-b62c5b9f8a70 · B: d378db4c-a77c-4efa-a4ea-d5172dcb3640)

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 / 4 | `CivicFact` triggers lack synced `aria-expanded`/`aria-controls`; `LiveStatusBar` couples weather + forex into one `Promise.all` (one error blanks both); blocked OSM `<iframe>` covers its warm fallback card with an opaque dark box. |
| 2 | Match System / Real World | 3 / 4 | Desktop `/fil/` header nav wraps onto 2 lines at 1440px (`Makipag-ugnayan` splits at hyphen); `CivicFactPopover` mixes resident verification with raw GitHub repo paths. |
| 3 | User Control and Freedom | 3 / 4 | Focusing the empty hero search input immediately drops a 10-item panel over Quick Errands before typing, and clearing re-opens the full list instead of returning to the clean counter. |
| 4 | Consistency and Standards | 2 / 4 | Hard eyebrow ban still violated on `ServiceDetailPage.astro:128-135`; sibling popover buttons have mismatched heights (`Verify original source` 2-line vs `Copy citation` 28px); raw Unicode `→`/`↗` in `.astro` clashes with `lucide-react` in islands; `DESIGN.md` still mentions removed Ten Doors Roman numerals. |
| 5 | Error Prevention | 3 / 4 | Sub-44px mobile touch targets across `CivicFact` (25px), `EN|FIL` (36×36px), `HotlineBar` (36px), `Menu` (40px), `Quick Errands` (40px), `WikiActionBar` (40px), `LiveStatusBar` Retry (28px), and `Footer` links (18.5px). |
| 6 | Recognition Rather Than Recall | 3 / 4 | Mobile `/budget/` DPWH table (`min-w-[56rem]`) hides Cost, Contractor, Status, and Date off-screen with zero scroll cue; mobile hero search placeholders clip mid-word against the desktop-only `/` keycap. |
| 7 | Flexibility and Efficiency | 3 / 4 | Hero search input declares `aria-expanded`/`aria-controls` without `role="combobox"`, `role="listbox"`, `role="option"`, or `aria-activedescendant`; desktop-only `/` keycap eats mobile input width. |
| 8 | Aesthetic and Minimalist Design | 3 / 4 | `CivicFactPopover` clips off the viewport top on upward flip (`ui/popover.tsx:28`); `OriginCard` brass circle overlaps body text; `SearchFrame` Capiz diamonds cross `QUICK ERRANDS`; 4-col Quick facts on service detail pages truncate provenance stamps. |
| 9 | Error Recovery | 3 / 4 | Blocked OSM iframe obscures its own recovery card (`HomePage.astro:471-501`); `LiveStatusBar` Retry button is 28px and fails both feeds together when one upstream API errors. |
| 10 | Help and Documentation | 3 / 4 | `CivicFactPopover` gives 4 GitHub contributor controls equal visual weight to resident source verification; 4 repeated truncated `Source pending v...` pills on service detail pages clutter rather than clarify. |
| **Total** | | **29/40** | **Good** |

## Design Specificity Verdict

**LLM assessment:** BetterBagac now clearly feels authored for Bagac—not a generic `.gov.ph` portal or SaaS dashboard wearing a municipal logo. The Plaza & Baldosa material world (Lime Plaster `#F6F1E7`, Piedra Stone `#EAE0CE`, Warm Paper `#FCF9F2`, Narra `#2B1D14`, Baldosa Terracotta `#9A3D24`), self-hosted Newsreader + IBM Plex Sans + IBM Plex Mono, flat 1px structural hairlines, 4px terracotta/brass `HeaderCornice`, SVG Capiz lattice `SearchFrame`, geometric Baldosa `MotifDivider`, bottom `WikiActionBar`, and sticky `OriginCard` deliver a cohesive **"Las Casas Heritage Civic Reading Room."** Remaining friction is strictly fit-and-finish under real-world pressure: upward-flipped popovers clipping off-screen, mobile `/budget/` DPWH table discoverability, Filipino desktop header wrapping at 1440px, sub-44px mobile targets, incomplete ARIA combobox roles, and one remaining eyebrow ban on `ServiceDetailPage.astro`. Cognitive load has improved noticeably (header 7 links, Ten Doors 10 cells, bare-focus 10-item search drop, and 6-action `CivicFactPopover` remain the 4 decision points above 4 options).

**Deterministic scan:** `impeccable detect --json` exited with code `2` on source (`src/core src/site/motifs src/pages`: **1 finding**) and 5 built HTML pages (`dist/index.html`, `dist/fil/index.html`, `dist/budget/index.html`, `dist/service-details/birth-certificate/index.html`, `dist/data-sources/index.html`: **106 findings**), with **0 genuine actionable defects**:
- **Documented intentional brand exceptions (11):** 1× `side-tab` on `src/site/motifs/OriginCard.astro:30` (sole documented `DESIGN.md` exception; zero in `src/core/`), 5× `cream-palette` (`#F6F1E7` Lime Plaster ground), 5× `repeating-stripes-gradient` (4px `HeaderCornice.astro` brass tick bar).
- **Static-analyzer false positives (96):** 95× `cramped-padding` (Tailwind v4 `calc(var(--spacing) * N)` / logical `padding-inline`/`padding-block` not evaluated by static parser + full-bleed band wrappers whose inner containers carry 8–48px padding) and 1× `design-system-color` on `dist/budget/index.html:61` (DPWH contract ID `#25C00310` inside serialized island props misparsed as an 8-digit hex color).
- **Where LLM caught issues the CLI detector missed:** Upward-flipped `CivicFactPopover` viewport clipping, mobile `/budget/` `DPWHTable` horizontal hiding, `/fil/` 1440px desktop header 2-line wrap, `ServiceDetailPage.astro:128-135` category eyebrow above `<h1>` (an `<a>` rather than `<p>`), incomplete ARIA combobox/popover roles, blocked OSM iframe covering its fallback card, and sub-44px mobile touch targets. *(Incidental note from B: `AccordionItem` in `accordion.tsx:14` uses `border-b` without `last:border-b-0`, producing a double bottom hairline on the final FAQ row.)*

**Visual overlays:** No user-visible browser overlay is available—Antigravity's browser subagent disables mutable `page.evaluate` script injection, so live-server DOM overlay injection was skipped. Live rendered pixels were verified visually on desktop (`1440×900`) and mobile (`390×844`) in Assessment A, backed by the CLI deterministic scan in Assessment B.

## Overall Impression

This polish pass moved BetterBagac cleanly out of "promising prototype" (`25/40`) and into a genuinely distinctive, mechanically clean civic product (`29/40`, 0 genuine CLI detector defects). The core visual world, inline errand counter, short provenance pills, and bilingual honesty are working well. The next jump from Good (`29/40`) to Great (`34+/40`) is pure execution rigor: stop `CivicFactPopover` from clipping on upward flips, give mobile `/budget/` users real DPWH project cards instead of an unlabeled 925px horizontal table, keep the `/fil/` desktop header on a single line at 1440px, close the ARIA combobox and 44px touch-target gaps, and make the OSM map click-to-load so offline/blocked browsers never paint a dark void over your warm fallback card.

## What's Working

1. **Unmistakable Material & Typographic World (`src/site/theme.css`, `src/styles/global.css`):** Lime Plaster, Piedra Stone, Warm Paper, Narra, and Baldosa Terracotta paired with self-hosted Newsreader + IBM Plex Sans/Mono, themed browser surfaces, and flat 1px hairlines create a calm heritage reading room with ≥5:1 contrast across all pairs.
2. **Inline Provenance Architecture & Bilingual Honesty (`CivicFact.astro`, `/data-sources`, `ServiceDetailPage.astro`):** Concise `BLGF · 2026-11-09` and `DPWH · 2026-10-25` pills align cleanly across `/` and `/budget/`, backed by a single lazy popover island and a build-time ledger with zero fabricated steps or translations.
3. **Zero-Modal Errand Counter & Zero-JS Reading Discipline (`SearchModal.tsx`, `SearchFrame.astro`):** Direct inline typing with 4 complete bilingual quick errands and 0-KB-JS static reading pages serve residents on low-end phones without modal friction or bloat.

## Priority Issues

### 1. [P0] `CivicFactPopover` clips off the viewport edge on upward flip & tall content, with mismatched button heights and contributor clutter
- **What:** In `src/core/islands/ui/popover.tsx:28` and `src/core/islands/CivicFactPopover.tsx:464-611`, clicking `Population` on desktop flips the popover upward (`side="top"`) and slices the `UNVERIFIED LEGACY` badge off the top of the viewport because `max-h-[min(80vh,32rem)]` ignores Radix's available collision height and sticky header clearance. Inside, `Verify original source` (2 lines) sits beside a `28px` `Copy citation` button (`Button size="sm"`), and 4 GitHub contributor controls + email fallback + repo path compete with resident source verification.
- **Why it matters:** Provenance inspection is BetterBagac's trust anchor; clipping the badge off-screen and crowding resident verification with developer GitHub links hurts both legibility and confidence.
- **Fix:** Constrain `PopoverContent` with `max-h-[min(var(--radix-popover-content-available-height),30rem)]` and `collisionPadding={{ top: 84, right: 12, bottom: 12, left: 12 }}`; equalize the `Verify source` / `Copy citation` button heights (`min-h-[40px]`); and collapse contributor actions (`Edit source file`, `View history`, `Report issue`, email fallback, `Source file:`) into a clean native `<details>` ("Suggest a correction / Contribute") at the bottom of the popover.
- **Suggested command:** `$impeccable harden` then `$impeccable distill`

### 2. [P0] Mobile `/budget/` `DPWHTable` hides Cost, Status, Contractor, and Date off-screen with zero scroll cue
- **What:** `src/core/islands/DPWHTable.tsx:213-315` sets `min-w-[56rem]` inside `overflow-x-auto` with no mobile card view or scroll cue. At `390×844`, residents see only ALL-CAPS project descriptions while every peso amount, contractor, completion date, and status badge is hidden off-screen to the right.
- **Why it matters:** A Bagac resident auditing public works on a phone misses the actual peso figures and project statuses—the entire reason `/budget/` exists.
- **Fix:** Render a stacked Warm Paper card list below `md` (`md:hidden`) displaying Contract ID, project name, **Cost + `<CivicFact>` pill**, **Status badge**, location, contractor, and date; keep the full `<table>` for `md:block` with an explicit scroll hint on intermediate tablet widths.
- **Suggested command:** `$impeccable adapt`

### 3. [P1] Desktop `/fil/` header wraps onto 2 lines at 1440px, and mobile touch targets fall below 44px across key controls
- **What:** At `1440×900` on `/fil/`, `Header.astro:45-137` wraps `Mga Serbisyo`, `Mga Pinagmulan ng Datos`, and `Makipag-ugnayan` (splitting at the hyphen) onto 2 lines, violating `DESIGN.md`'s Filipino-first sizing rule. On `390×844` mobile, touch targets fall under 44px across `CivicFact` pills (`25px`), `EN`/`FIL` (`36×36px`), `HotlineBar` (`36px`), `Menu` (`40px`), `Quick Errands` (`40px`), `WikiActionBar` (`40px`), `SearchModal` Clear (`36×36px`), `LiveStatusBar` Retry (`28px`), and `Footer` links (`18.5px`).
- **Why it matters:** Filipino is a first-class locale and mobile phones are the primary resident device; wrapped desktop nav and tiny phone targets degrade daily usability.
- **Fix:** Add `whitespace-nowrap` to desktop nav links and tighten `nav.dataSources` in `chrome.ts` (e.g., `"Pinagmulan"` in nav while keeping full `"Mga Pinagmulan ng Datos"` as page `<h1>`) or adjust spacing so all 7 links fit cleanly on one row at `1280px+`; raise mobile tap hit areas to `>=44px` (using pseudo-element hit-area expansion on inline `CivicFact` pills so visual density stays compact).
- **Suggested command:** `$impeccable typeset` then `$impeccable audit`

### 4. [P1] Incomplete ARIA combobox/popover roles, bare-focus search dropdown & clipped mobile placeholder, plus blocked OSM iframe covering its fallback
- **What:**
  - `SearchModal.tsx:297-360` sets `aria-expanded`/`aria-controls` on hero `<Input>` without `role="combobox"`, `role="listbox"`, `role="option"`, or `aria-activedescendant`; focuses open a 10-item panel over Quick Errands before typing; and the desktop-only `<kbd>/</kbd>` badge clips mobile placeholders mid-word (`"Maghanap ng serbisyo, hal. se"`).
  - `CivicFact.astro:38-44` + `CivicFactPopover.tsx:148-174` never sync `aria-expanded` or `aria-controls` onto the active trigger.
  - `HomePage.astro:471-501` renders an eager third-party OpenStreetMap `<iframe>` (`z-10`) that paints an opaque dark rectangle over its warm fallback coordinates/address card whenever OSM is blocked or offline.
- **Why it matters:** Screen-reader users cannot track keyboard selection in hero search or open state on provenance triggers, mobile residents see truncated search hints, and blocked/offline browsers display a broken dark box.
- **Fix:** Complete the WAI-ARIA combobox/listbox pattern and sync `aria-expanded`/`aria-controls` on `[data-civic-fact]` buttons; hide `<kbd>/</kbd>` below `sm` (`hidden sm:inline-flex`) and open hero search results only once `query.trim().length > 0`, `activeCategory !== "all"`, or `ArrowDown` is pressed; and replace the eager OSM `<iframe>` with a click-to-load interactive map facade over the warm address/coordinates card (which also eliminates unsolicited third-party OSM requests).
- **Suggested command:** `$impeccable audit` then `$impeccable harden`

### 5. [P1] Remaining craft-floor & interior-page finish slips: `ServiceDetailPage` eyebrow & cramped 4-col Quick facts, `OriginCard` ring overlap, coupled `LiveStatusBar` feeds, and mixed Unicode arrows
- **What:**
  - `ServiceDetailPage.astro:128-135` still renders an uppercase tracked category kicker (`CERTIFICATES & VITAL RECORDS`) directly above `<h1>Birth Certificate</h1>` (duplicating the breadcrumb above it), and its `xl:grid-cols-4` Quick facts block (`:236-254`) crowds `"Owner/Representative"` and truncates all 4 provenance pills to `"• Source pending v..."`.
  - `OriginCard.astro:32-36` decorative brass circle overlaps body prose (`"account of"` / `"the name"`).
  - `LiveStatusBar.tsx:218-246` couples Open-Meteo and Frankfurter in one `Promise.all` (one error blanks both) and floats `LIVE` at the bottom instead of the card header.
  - `.astro` templates mix raw Unicode `→`/`↗` glyphs with `lucide-react` 1.5px stroked SVGs used in islands; `DataSourcesPage.astro:168` caps its methodology note box at `max-w-3xl` inside a `max-w-6xl` grid; and `DESIGN.md:332` still documents removed Ten Doors Roman numerals.
- **Why it matters:** Interior pages are where residents actually complete errands—polishing these brings interior pages up to the same craft bar as the homepage.
- **Fix:** Remove the category kicker above `<h1>` on `ServiceDetailPage` and switch Quick facts to `sm:grid-cols-2`; offset `OriginCard`'s brass ring (`-right-6 -top-6`); switch `LiveStatusBar` to `Promise.allSettled` with `LIVE` in the top row; add a tiny zero-JS `Icon.astro` (`arrow-right`, `external-link` matching Lucide's 1.5px stroke); let `DataSourcesPage`'s note card span full width with `max-w-prose` inside; and sync `DESIGN.md:332` (plus align `TenDoorsGrid` count badge left and add `last:border-b-0` to `AccordionItem`).
- **Suggested command:** `$impeccable polish`

## Persona Red Flags

- **Jordan (First-Timer on desktop):** Understands the portal immediately and finds `Birth Certificate` quickly, but clicking `Population` slices the top of `CivicFactPopover` off-screen, focusing the search bar immediately hides Quick Errands, and `/service-details/birth-certificate/` shows 4 cramped truncated `• Source pending v...` pills.
- **Sam (Accessibility-Dependent keyboard/screen-reader user):** Skip link, 2px terracotta focus rings, Escape dismissal, and ≥5:1 contrast work well, but hero search lacks `role="combobox"`/`role="listbox"`/`aria-activedescendant` (hiding Arrow key selection), `CivicFact` triggers lack synced `aria-expanded`/`aria-controls`, and the blocked OSM `<iframe>` sits in tab order as an opaque dark frame over its own fallback link.
- **Bagac Resident on a Mid-Range Phone (390px, `/fil/` and `/budget/`):** Enjoys zero horizontal page overflow and localized Filipino Quick Errands, but `/budget/` hides every DPWH contract cost, contractor, and status off-screen with no scroll hint; `/fil/` hero placeholder clips mid-word (`"Maghanap ng serbisyo, hal. se"`) against an unusable `/` keycap; and `CivicFact` (`25px`), `EN`/`FIL` (`36×36px`), `HotlineBar` (`36px`), and `WikiActionBar` (`40px`) are smaller than 44px.

## Minor Observations

- `src/core/components/TenDoorsGrid.astro:54-58`: With Roman numerals removed, `justify-end` leaves the top-left corner of every category cell blank; left-aligning the `N SERVICES` badge (`justify-start`) aligns cleanly with the Newsreader heading below.
- `src/core/islands/ui/accordion.tsx:14`: `AccordionItem` applies `border-b border-border` without `last:border-b-0`, causing a double bottom border on the final FAQ row inside bordered wrappers.
- `src/site/motifs/SearchFrame.astro:11-48` + `HomePage.astro:211`: The SVG Capiz brass diamonds cross behind the unboxed `QUICK ERRANDS` text; adding `inline-block bg-surface/90 px-1` or softening lattice opacity to `0.2` sharpens readability.
- `src/core/components/Footer.astro:61`: Adding an explicit `Email:` label before the Municipality's published Gmail mirrors `Official LGU website:` directly below it.
- `src/core/islands/LiveStatusBar.tsx`: Reserving a modest `min-h` on mobile prevents the card from jumping vertically when weather + forex hydrate.

## Questions to Consider

1. **Is `CivicFactPopover` trying to serve two different users at once?** Folding GitHub contributor tools (`Edit source file`, `View history`, `Report issue`, raw repo path) inside a compact `<details>` disclosure would cut the popover height in half so residents see the source and verification button immediately without viewport clipping.
2. **In a zero-analytics, privacy-first static civic reading room, should the Municipal Hall map be click-to-load instead of an eager third-party OpenStreetMap `<iframe>`?** Click-to-load simultaneously fixes the opaque dark blocked-iframe defect and prevents unsolicited third-party requests on every homepage load.
3. **If Filipino is a first-class language in `DESIGN.md`, should we lock desktop header labels to Filipino widths first (`whitespace-nowrap` + concise `Pinagmulan` nav label) so `/fil/` never wraps onto two lines at 1440px?**
