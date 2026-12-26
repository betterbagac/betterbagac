---
target: src/core/pages/HomePage.astro
total_score: 25
max_score: 40
na_heuristics: 
p0_count: 2
p1_count: 2
target_identity: "file:/Users/jmrecondo/Documents/projects/betterbagac/src/core/pages/HomePage.astro"
target_fingerprint: "sha256:b0bfac0a48e70dcb5470a69b54d6e947ffd2c75044113d4e2d47bff804af991b"
target_path: /Users/jmrecondo/Documents/projects/betterbagac/src/core/pages/HomePage.astro
timestamp: 2026-12-26T19-08-25Z
slug: src-core-pages-homepage-astro
closed: true
---
Method: dual-agent (A: 1e51e3ca-e739-424e-94d3-55f7ea9e625a · B: 2f4f16c3-9be2-4f4a-bdb9-de9b15f13fba)

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 / 4 | BLGF `CivicFact` pills truncate before showing the retrieval date (`2026-11-09`), and `WikiActionBar`'s `Read` link lacks an active-page indicator. |
| 2 | Match System / Real World | 2 / 4 | GitHub wiki chrome (`Read · Edit this page · View history · Report issue`) greets residents above the fold on `/`; `/fil` leaks English in 3 of 4 hero Quick Errands and hardcoded `WEATHER_CONDITIONS`. |
| 3 | User Control and Freedom | 3 / 4 | `SearchModal` omits an inline clear button (`search.clear` is defined in `chrome.ts` but unused), and the header Transparency `<details>` menu does not dismiss on `Escape` or outside click. |
| 4 | Consistency and Standards | 2 / 4 | `shadow-none` on overlays removes figure-ground separation; 9 `border-l-4` side stripes in `src/core/` contradict `DESIGN.md`; icons mix inline SVGs with raw Unicode (`⧉`, `×`, `↗`); `Civic Ledger` row 2 breaks alignment. |
| 5 | Error Prevention | 2 / 4 | Sub-44px mobile tap targets (`EN`/`FIL` at `16×16px`, hotlines at `16px`, `CivicFact` pills at `20px`) invite mis-taps; sticky `<details>` dropdown can stay open over scrolled content. |
| 6 | Recognition Rather Than Recall | 2 / 4 | Hero search trigger hides keyword examples on mobile (`hidden sm:inline`), leaving only `"Search"` / `"Maghanap"`; modal opens showing 4 consecutive `PARTIAL` agricultural/ALS entries first. |
| 7 | Flexibility and Efficiency | 3 / 4 | Homepage search forces an extra modal click instead of direct typing; `DPWHTable` defaults to 8 rows of `₱0.00` (`Not yet awarded / FOR PROCUREMENT`) projects on `/budget`. |
| 8 | Aesthetic and Minimalist Design | 2 / 4 | Six stacked chrome/content bands compete above the fold (~180px mobile chrome before the hero `<h1>`); 8 banned eyebrow/kicker labels, 10px/11px undersized UI text, and repeated `Source pending verification` badges add visual clutter. |
| 9 | Error Recovery | 3 / 4 | `LiveStatusBar` error/retry states are solid, but `CivicFactPopover` fails clipboard copy without exposing selectable fallback text and the OSM `<iframe>` leaves a dead navy box when blocked or offline. |
| 10 | Help and Documentation | 3 / 4 | `/data-sources` and partial-service honesty are strong, but `CivicFactPopover` clips its own `Source file:` line off-screen on a 900px viewport and `WikiActionBar` surfaces contributor chrome to first-time residents above the fold. |
| **Total** | | **25/40** | **Acceptable** |

## Design Specificity Verdict

**LLM assessment:** BetterBagac is genuinely art-directed on material palette and typography—Lime Plaster (`#F6F1E7`), Piedra Stone (`#EAE0CE`), Warm Paper (`#FCF9F2`), Narra (`#2B1D14`), Baldosa Terracotta (`#9A3D24`), and self-hosted `Newsreader Variable` + `IBM Plex Sans` + `IBM Plex Mono` immediately separate it from boilerplate `.gov.ph` portals and blue SaaS dashboards. However, the layout and interaction model regress halfway back into a generic wireframe template: the hero `"errand counter"` (`SearchFrame.astro`) paints a literal 28px two-axis blueprint grid behind a solid terracotta button that opens a modal instead of letting residents type; `BudgetPage` uses a standard 5-card metric grid with an orphan 6th slot; `Latest Updates` boxes 3 unclickable summary blurbs like interactive cards; and `MotifDivider.astro` stamps hand-coded Bezier hills and 3 cloned, scaled heron silhouettes between sections. Cognitive load fails **7 of 8 checklist items**, with 5 decision points exceeding the ≤4-option working-memory limit (Header 7 nav links + locale toggle, Ten Doors 10 ungrouped boxes, `SearchModal` 11 filter chips, `CivicFactPopover` 6 stacked actions, `DPWHTable` 5 tabs + search).

**Deterministic scan:** `impeccable detect --json` exited with code `2` on both source (`src/core src/site/motifs src/pages`: **114 findings** — 10 warnings, 104 advisories) and 5 built HTML pages (`dist/index.html`, `dist/fil/index.html`, `dist/budget/index.html`, `dist/service-details/birth-certificate/index.html`, `dist/data-sources/index.html`: **221 findings** — 200 warnings, 21 advisories).
- **Where detector & LLM agree:** `side-tab` (`border-l-4`) on `BudgetPage.astro:237` and `ServiceDetailPage.astro:157,178`; `codex-grid-background` on `SearchFrame.astro:15`; `hero-eyebrow-chip` (2 warnings) and `kicker-above-heading` (6 warnings) above `h1`/`h2`.
- **Additional issues caught by detector:** 6 more `border-l-4` side-tab violations in `src/core/` (`LegislativeList.astro:53`, `AccessibilityPage.astro:66`, `ContactPage.astro:91`, `DataSourcesPage.astro:172`, `PrivacyPage.astro:64`, `TermsPage.astro:65`); **64 `undersized-ui-text` (`10px`)** and **15 `tiny-text` (`11px`)** findings (`HotlineBar.astro:38`, `DataSourcesTable.astro:94,148`, `DPWHTable.tsx:285`, `CivicFact.astro:44`, plus 103 `design-system-font-size` advisories across 32 files); **5 `design-system-font` warnings** because `DESIGN.md` YAML frontmatter omits `ibm plex mono`; and **1 `em-dash-overuse` advisory** on `/budget` (18 `—` characters).
- **False positives / deliberate choices:** `cramped-padding` (99 warnings — Tailwind v4 `calc(var(--spacing) * N)` not evaluated by static CSS parser + inner-child padding wrappers); `cream-palette` (5 warnings — intentional `#F6F1E7` Lime Plaster ground); `repeating-stripes-gradient` (5 advisories — intentional 4px `HeaderCornice`); `side-tab` on `OriginCard.astro:31` (1 of 10 — documented `DESIGN.md` exception); `tight-leading` (7 warnings — intentional `1.2` display heading / single-line truncated pills).

**Visual overlays:** No user-visible browser overlay is available—Antigravity's browser subagent disables mutable script injection (`page.evaluate`), so live-server overlay injection was skipped. Live rendered pixels were verified visually in Assessment A and backed by the CLI deterministic scan on source and built `dist/` HTML in Assessment B.

## Overall Impression

The typography, warm heritage palette, zero-JS reading pages, and radical data honesty already make BetterBagac feel far more principled than a typical municipal site. The single biggest thing holding it back is friction right at the front door: a resident opens the homepage and hits 180px of emergency/wiki chrome, a modal-gated search button on a graph-paper box, truncated provenance pills that break alignment and open shadowless clipping popovers, and a pile of tiny `10px`/`11px` eyebrows and labels. Strip the chrome, make the errand counter directly typeable, fix the provenance pill + popover geometry, and enforce the craft floor—this jumps from "promising prototype" to a flagship civic reading room.

## What's Working

1. **Cohesive Material Palette & Type Discipline (`src/site/theme.css`, `src/styles/global.css`):** Lime Plaster, Piedra Stone, Warm Paper, Narra, and Baldosa Terracotta paired with self-hosted `Newsreader Variable`, `IBM Plex Sans`, and `IBM Plex Mono` deliver 6.4:1–15:1 primary contrast and authentic heritage calm with zero resting-card shadow clutter.
2. **Real Bilingual Search & Honest Live States (`SearchModal.tsx`, `LiveStatusBar.tsx`):** Filipino errands like `"amilyar"` resolve directly to matching services, and `LiveStatusBar` communicates real `Fetching…` → `Live` → `Unavailable + Retry` states without fabricating weather or exchange rates.
3. **Radical Provenance Honesty on 0-KB-JS Reading Pages (`ServiceDetailPage.astro`, `CivicFact.astro`):** Refusing to invent missing steps or fees for partial services while attaching verifiable provenance inspection to public figures is unusually disciplined civic UX.

## Priority Issues

### 1. [P0] Modal-gated hero search + blueprint grid frame blocks the #1 resident task
- **What:** The hero `"Bagac errand counter"` (`src/core/pages/HomePage.astro:205-234`, `src/site/motifs/SearchFrame.astro:10-25`, `src/core/islands/SearchModal.tsx:135-157, 179-211`) renders a solid terracotta `"Search"` button over a CSS 28px two-axis grid (`codex-grid-background`), hides keyword examples on mobile (`hidden sm:inline`), and opens a modal packed with 11 wrapped category chips and 4 consecutive `PARTIAL` agricultural/ALS entries before typing.
- **Why it matters:** Residents arrive wanting to type `"birth certificate"` or `"amilyar"` immediately. Gating the primary action behind a modal and leading with `PARTIAL` stubs creates immediate friction and makes the portal look empty.
- **Fix:** Make the hero errand counter an inline combobox input (retain `/` shortcut and keep modal search only as a compact header/subpage launcher if needed); display mobile search hints; replace the 11 wrapped category chips with a compact `<select>` or single-row horizontal strip; wire `search.clear` (`chrome.ts:104`) as an inline clear button; rank verified/complete popular services above `PARTIAL` stubs when the query is empty; and replace `SearchFrame.astro`'s 28px CSS grid with either a crisp bordered Warm Paper counter or the actual low-opacity SVG Capiz lattice specified in `DESIGN.md`.
- **Suggested command:** `$impeccable distill`

### 2. [P0] `CivicFact` pills truncate retrieval dates, break `Civic Ledger` alignment, and open a shadowless, clipping `CivicFactPopover` that hijacks keyboard Tab
- **What:** `CivicFact.astro:40-50` truncates BLGF stamps to `"Bureau of Local Government Finance (BL..."` on `/` and `/budget`, hiding `2026-11-09` and forcing `₱237.8M` onto a left-aligned second line in `Civic Ledger` (`HomePage.astro:266-277`). Opening `CivicFactPopover` (`popover.tsx:26`, `CivicFactPopover.tsx:249-265, 480-603`) reveals `shadow-none` (visually merging into `Live conditions` below), no `max-h` scroll (clipping `Source file:` off a 900px viewport), 6 stacked action controls, raw Unicode `"✓"`/`"⧉"` glyphs, and `focusin` auto-opening that hijacks keyboard Tab navigation.
- **Why it matters:** Provenance is BetterBagac's core trust feature—if dates are clipped, overlays bleed into background cards, and keyboard users get trapped in auto-opening dialogs on every Tab press, trust and accessibility both fail.
- **Fix:** Render concise short source labels in inline pills (`BLGF · 2026-11-09`) while keeping the full agency name inside the popover; align all 3 `Civic Ledger` rows consistently; add a restrained elevation shadow to `PopoverContent` and `DialogContent` (matching `DESIGN.md`'s overlay rule) plus `max-h-[min(75vh,28rem)] overflow-y-auto`; open `CivicFactPopover` on click/Enter/Space (or intentional hover) instead of `focusin`; group secondary GitHub links (`Edit · History · Report`) into one compact footer row; and replace raw `"✓"`/`"⧉"`/`"×"` with `lucide-react` icons.
- **Suggested command:** `$impeccable polish`

### 3. [P1] Craft-floor violations across core templates: 8 eyebrows, 9 banned `border-l-4` side-tabs, 10px/11px undersized UI text, unthemed browser surfaces, scenic SVG `MotifDivider`, and `DESIGN.md` font drift
- **What:** Both assessments independently flagged systemic craft-floor breaches:
  - **8 eyebrows/kickers** above headings (`HomePage.astro:192-194, 241-243, 429-436`, `BudgetPage.astro:151-153`, `DataSourcesPage.astro:133`, `ServiceDetailPage.astro:111-116, 161-163, 349-350`, `OriginCard.astro:36-40`).
  - **9 `border-l-4` side-tab callouts** in `src/core/` (`LegislativeList.astro:53`, `AccessibilityPage.astro:66`, `BudgetPage.astro:237`, `ContactPage.astro:91`, `DataSourcesPage.astro:172`, `PrivacyPage.astro:64`, `ServiceDetailPage.astro:157,178`, `TermsPage.astro:65`) violating both the craft floor and `DESIGN.md`'s own exception rule.
  - **64 `undersized-ui-text` (`10px`) + 15 `tiny-text` (`11px`)** built-HTML hits (103 `design-system-font-size` advisories across 32 files, incl. `HotlineBar.astro:38`, `DataSourcesTable.astro:94,148`, `DPWHTable.tsx:285`).
  - **Unthemed browser surfaces** in `src/styles/global.css:52-94` (no `::selection`, `caret-color`, `accent-color`, `scrollbar-color`, `text-underline-offset`, `h1-h3 { text-wrap: balance }`, or `-0.01em` display tracking).
  - **Scenic SVG clipart** in `MotifDivider.astro:17-134` (3 cloned scaled bird paths over Bezier hills) and **`DESIGN.md` YAML frontmatter** omitting `ibm plex mono` (5 `design-system-font` warnings).
- **Why it matters:** These tells degrade legibility on phones, make the warm reading room snap back to OS defaults, and contradict BetterBagac's own design spec.
- **Fix:** Remove the uppercase eyebrow blocks above headings; replace the 9 `src/core/` `border-l-4` stripes with full `1px` hairline-bordered callouts (`bg-band`/`bg-surface`); promote `10px`/`11px` functional labels, table headers, and disclaimers to `text-xs` (`12px`); theme `::selection`, `caret-color`, `accent-color`, `scrollbar-color`, `text-underline-offset`, `-0.01em` display tracking, and `text-wrap: balance` in `src/styles/global.css`; replace `MotifDivider.astro` with a clean geometric baldosa rule; and add `mono: "IBM Plex Mono"` to `DESIGN.md` YAML frontmatter.
- **Suggested command:** `$impeccable audit` then `$impeccable typeset`

### 4. [P1] Mobile ergonomics & `/fil` parity gaps: ~180px top-heavy chrome, sub-44px tap targets, unmanaged `<details>` menu, and English leaks on `/fil`
- **What:** On a 390px mobile viewport, ~180px of red `HotlineBar` + `Header` + 2-line GitHub `WikiActionBar` precede the hero headline; `EN`/`FIL` (`16×16px`), hotlines (`16px` tall), `CivicFact` pills (`20px` tall), and Quick Errands (`30px` tall) fall below 44px touch targets; `Header.astro:89` `<details>` dropdown never dismisses on `Escape` or outside click; `/fil` renders 3 English Quick Errands, hardcoded English `WEATHER_CONDITIONS` (`LiveStatusBar.tsx:35-62`), and hardcoded English `aria-label="Close"` (`dialog.tsx:41`).
- **Why it matters:** Most Bagac residents access municipal errands on mid-range phones in Filipino/Tagalog; cramped tap targets and English leaks directly inside the `/fil` hero undermine usability and bilingual credibility.
- **Fix:** Relocate `WikiActionBar` off the top of the homepage (place quietly at the bottom of record/article pages or above the footer); expand touch hit areas to ≥44px on locale switchers, hotline links, and quick errands; add Escape/outside-click dismissal to the Transparency dropdown; localize `WEATHER_CONDITIONS` and `dialog.tsx` Close label via `tChrome`; and use verified Filipino titles (or already-translated services) for the 4 `/fil` Quick Errands.
- **Suggested command:** `$impeccable adapt`

### 5. [P2] Credibility & layout paper cuts: dangling address comma, duplicate footer email, `₱0.00` DPWH first screen, 5-card `BudgetPage` orphan hole, and ~500px `OriginCard` void
- **What:** `municipality.config.ts:99` renders `"Bagac,"` with a trailing comma in two places; `Footer.astro:42-50` prints `volunteer@betterbagac.org` twice; `DPWHTable.tsx:107-146` defaults to 8 straight `₱0.00` (`Not yet awarded / FOR PROCUREMENT`) rows on `/budget`; `BudgetPage.astro:173` puts 5 metric cards into `lg:grid-cols-3` leaving an empty 6th slot; `HomePage.astro:402-409` leaves ~500px of blank space under `OriginCard` beside `HistoryTimeline`; and `HomePage.astro:453-460` shows a dead dark box if the OSM `<iframe>` is blocked/offline.
- **Why it matters:** Small data-formatting and layout slips create an avoidable "is this finished / trustworthy?" moment right as residents decide whether to rely on the portal.
- **Fix:** Fix `hallAddress` formatting; collapse duplicate footer volunteer email and attribute the LGU-published Gmail source cleanly; default-sort `DPWHTable` so funded/ongoing/completed contracts appear before `₱0.00` procurement stubs (while keeping procurement filterable); restyle the 5 `/budget` metrics as a balanced 2+3 hierarchy or tabular ledger; add `lg:sticky lg:top-24` to `OriginCard`; and render a coordinates/address fallback card behind the OSM iframe.
- **Suggested command:** `$impeccable harden`

## Persona Red Flags

- **Jordan (First-Timer — new resident or student):** Greeted by a crimson emergency banner and `Read · Edit this page ↗ · View history ↗ · Report issue ↗` before the hero headline, blurring whether this is a civic guide, alert board, or developer wiki. Opening Search immediately displays 4 `PARTIAL` agricultural/ALS entries, and the footer lists an unattributed personal Gmail under `Municipality contact channels`.
- **Sam (Accessibility-Dependent — keyboard / screen-reader / motor-impaired):** Tabbing across `Civic Ledger`, `/budget` metrics, or `DPWHTable` triggers `CivicFactPopover` on `focusin`, hijacking focus and visual layout on every Tab press. The `<details>` Transparency menu never closes on `Escape` or focus-out; `16×16px` locale links and `20px` provenance pills fail WCAG target-size guidance; and `dialog.tsx:41` hardcodes English `aria-label="Close"` on `/fil`.
- **Bagac Resident on a Mid-Range Phone (Filipino speaker mid-errand, 390px):** Loses ~180px of above-the-fold space to top chrome, sees `"Maghanap"` with hidden search hints (`hidden sm:inline`), hits 3 untranslated English Quick Errands and `"Light drizzle"` right inside `/fil`, and scrolls through ~7,060px (~8.4 screens) of single-column cards.

## Minor Observations

- `src/core/islands/LiveStatusBar.tsx:303` displays raw ISO timestamps (`2026-12-26T...`) instead of readable local Philippine time.
- `src/core/pages/HomePage.astro:349-382` styles non-interactive `Latest Updates` summaries as bordered cards identical to clickable `ServiceCard`s, creating false click affordance; replace with a flat editorial news list.
- `src/core/components/TenDoorsGrid.astro:22-33, 66-68` stamps Roman numerals `I`–`X` onto 10 non-sequential service categories; drop arbitrary numbering or group into 2–3 intuitive life-event clusters.
- `src/core/components/WikiActionBar.astro` uses `text-border` (`#D6C6AC`) dot separators on `bg-band` (`#EAE0CE`), dropping to ~1.25:1 contrast.
- `src/core/components/Footer.astro` repeats the independent-portal disclaimer already shown in `HotlineBar` and Footer col 1 (three copies on `/`) and combines `mt-16` with section `py-10` into a 104px blank gap.
- `dist/budget/index.html` contains 18 em-dashes (`em-dash-overuse` advisory)—verify whether they are prose em-dashes or missing-value table placeholders (`—`) and replace missing cells with explicit labels like `"Not listed"` where appropriate.

## Questions to Consider

1. **Why is GitHub contributor chrome (`Read · Edit this page · View history · Report issue`) pinned above the fold on the homepage?** A resident checking civil-registry requirements is not a wiki editor—moving contributor tools to the bottom of interior record pages reclaims ~44px on mobile and calms first-impression hierarchy.
2. **If the homepage headline promises `"The Bagac errand counter"`, why can't residents type directly into it?** Turning the hero search into a real inline combobox removes an entire modal layer from the #1 civic journey.
3. **What does it do to resident trust when `Civic Ledger`, `Latest Updates`, and `/budget`'s DPWH table lead with `Source pending verification` badges and eight `₱0.00` un-awarded rows?** Honesty requires showing partial and procurement records, not putting the least-complete entries in your highest-visibility slots.
