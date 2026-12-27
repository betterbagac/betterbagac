---
target: src/core/pages/HomePage.astro
total_score: 30
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 3
target_identity: "file:/Users/jmrecondo/Documents/projects/betterbagac/src/core/pages/HomePage.astro"
target_fingerprint: "sha256:ff6b2a88fed23546b15871bea40f609d633f26c74c5b98cd2fc5fbb85c6094dc"
target_path: /Users/jmrecondo/Documents/projects/betterbagac/src/core/pages/HomePage.astro
timestamp: 2026-12-27T01-33-07Z
slug: src-core-pages-homepage-astro
---
Method: dual-agent (A: 726058ec · B: 14958473)

## Design Health Score

| # | Heuristic | Score | Key Issue |
| --- | --- | --- | --- |
| 1 | Visibility of System Status | 3 | Honest `Fetching…` → `LIVE` / `Unavailable` states, `CivicFact` stamps, and `aria-live` location strip; minor overlap when desktop inline search dropdown opens over `LiveStatusBar`, and `"Source pending verification"` repeats 4× on the homepage. |
| 2 | Match System / Real World | 3 | Bilingual EN/FIL build, Filipino search terms (`"amilyar"`, `"sertipiko"`), resident-oriented Ten Doors & Quick Errands; H1 `"Welcome to BetterBagac.org"` is site-centric rather than task-centric, and `"Civic Ledger"` reads slightly editorial. |
| 3 | User Control and Freedom | 3 | Escape closes menus/search cleanly, opt-in map facade & location strip; permanent `106–110px` sticky top stack cannot be dismissed, and mobile `<details>` menu lacks a backdrop scrim. |
| 4 | Consistency and Standards | 3 | Strong Plaza & Baldosa token discipline; missing `Cmd+K`/`Ctrl+K`, dark-mode contrast failures on `Check my barangay` and `--dark-primary-hover` (`4.1:1`), `border-t-accent` on rounded `SearchFrame`, literal `text-white` sun icon, and duplicate Municipal Hall photo/map links. |
| 5 | Error Prevention | 3 | Opt-in geolocation/map and clear external-link indicators; in `SearchModal`, `Clear search` (`X`) sits directly beside `Close dialog` (`X`), inviting accidental dismissal when fixing a typo. |
| 6 | Recognition Rather Than Recall | 4 | Task-rich search results surface fee, turnaround, office, and Filipizen badges inline; Quick Errands, Ten Doors with counts, and Popular/Recent searches minimize recall. Minor mobile truncation on placeholder and strip prompt. |
| 7 | Flexibility and Efficiency | 2 | `/` shortcut and zero-modal inline desktop hero search work well; no `Cmd+K`/`Ctrl+K`, no global search trigger in `Header.astro` on inner pages, and no jump links on the `9,854px` mobile homepage. |
| 8 | Aesthetic and Minimalist Design | 2 | Calm, warm reading-room cadence below the fold; above the fold is congested by a `142px` 3-bar top stack and an `842.66px` hero packing 4 cards that clip at `1280×800` and bury `HeroPanorama`. |
| 9 | Error Recovery | 4 | Fuzzy `"Did you mean"` suggestions in `SearchModal`, explicit `Unavailable + Retry` on `LiveStatusBar`, and distinct recovery states (denied, outside Bagac, outside country, unsupported, unavailable) in the location strip. |
| 10 | Help and Documentation | 3 | Strong `/data-sources`, `WikiActionBar` (`Read · Edit · View history · Report`), and `volunteer@betterbagac.org`; `CivicFact` pills read like static status badges rather than interactive provenance triggers. |
| **Total** | | **30/40** | **Good** |

## Design Specificity Verdict

**LLM assessment (unanchored):** BetterBagac feels genuinely authored for Bagac, Bataan — not category-interchangeable. The *Plaza & Baldosa* material palette (`#F6F1E7` Lime Plaster, `#EAE0CE` Piedra Stone, `#2B1D14` Narra ink, `#9A3D24` Baldosa Terracotta, `#B08D4F` Aged Brass), flat-at-rest `3px`/`2px` architectural geometry, *Gruvbox Espresso* dark mode, respectfully stamped *Lumbak + Tagak* / *Bakaw* `OriginCard`, symmetrical `MotifDivider`, and real Bagac photography (Las Casas / Umagol River, Friendship Tower, Bagac Coastline) anchor the site firmly in place. Specificity is currently diluted in three spots: `HeroPanorama.astro` (the custom brass architectural etching) is almost completely buried behind four opaque hero cards; the hero H1 (`"Welcome to BetterBagac.org"`) reads like a generic portal template; and the `"Part of BetterGov.ph"` badge in the `#2B1D14` Narra footer sits low-contrast against dark timber.

**Deterministic scan:** `impeccable detect --json` across 6 source files (`HomePage.astro`, `Header.astro`, `HotlineBar.astro`, `TenDoorsGrid.astro`, `SearchModal.tsx`, `Footer.astro`) and built `dist/index.html` exited with code `2` and **43 total findings** (`0` in source files, `43` in `dist/index.html`):
- **3 genuine defects caught by the detector (missed by visual review alone):**
  1. `low-contrast` (`dist/index.html`, source `src/site/theme.css:54-56`): dark-mode primary button `:hover` `#FCF9F2` on `--dark-primary-hover: #C95736` measures **4.1:1** (fails WCAG AA 4.5:1; e.g. `Load interactive map`).
  2. `border-accent-on-rounded` (`dist/index.html`, source `HomePage.astro:239-241` + `SearchFrame.astro:9`): `border-t-[3px] border-t-accent` on a `3px`-rounded `<SearchFrame>`, outside the two documented exceptions (`OriginCard` and `HeaderCornice`).
  3. `design-system-color` (`dist/index.html`, source `Header.astro:211`): literal `text-white` (`rgb(255,255,255)`) on the dark-mode sun icon instead of semantic `text-ink` (`#F4ECE0`).
- **9 intentional brand/design exceptions:** 1 `repeating-stripes-gradient` (`HeaderCornice.astro`), and 8 `design-system-color` advisories for valid Gruvbox Espresso dark-mode and BetterGov civic-blue tokens in `src/site/theme.css` not yet synced into `.impeccable/design.json`.
- **31 false positives:** 30 `cramped-padding` warnings (Tailwind v4 `calc(var(--spacing) * N)` not resolved by the static CSS parser + full-bleed band wrappers) and 1 `design-system-color` advisory on `rgba(0,0,0,0.45)` inside `HeroPanorama.astro` `mask-image`.

**Visual overlays:** No user-visible overlay was injected (mutable script injection into the sandboxed webview browser is unavailable). Fallback signal used: CLI detector on built `dist/index.html` + read-only live browser DOM/layout inspection across `http://localhost:4321/` and `/fil` (desktop `1280×800` light/dark and mobile `390×844` light + menu) and `/services` (`SearchModal`). All 5 viewport/route checks reported `0` console errors, `0` failed requests (`48/48` `200 OK`), and `0` horizontal overflow.

## Overall Impression

BetterBagac now has unmistakable warmth, civic honesty, and genuine Bagac character — the Espresso Dusk hero, Bagac photography, BetterGov civic-blue utility bar, and task-rich `SearchModal` are major leaps forward. The biggest drag on the experience is **above-the-fold congestion and dark/mobile polish**: three stacked top bars (`142px`, with `106–110px` permanently sticky) plus four competing hero cards push the hero to `842.66px`, clipping the viewport at `1280×800` and hiding `HeroPanorama`, while dark mode and mobile introduced a few concrete contrast, tap-target, and modal-ARIA regressions.

## What's Working

1. **Task-rich, zero-fluff search results (`SearchModal.tsx`):** Highlighted query matches paired inline with category, fee (`₱150`), turnaround (`15–30 minutes`), responsible office, and `Filipizen` / `External` badges answer resident questions before they even click through. Focus trapping and Escape-to-trigger focus restoration on `/services` work reliably.
2. **Cohesive Plaza & Baldosa material identity (`theme.css`, `TenDoorsGrid.astro`, `MotifDivider`, `OriginCard`):** Alternating Lime Plaster / Piedra Stone / Warm Paper bands, flat-at-rest architectural borders, `Inter Variable` + `IBM Plex Mono` discipline, Gruvbox Espresso dark mode, and respectfully attributed Bagac folklore create a distinct civic reading-room voice.
3. **Radical civic honesty (`LiveStatusBar.tsx`, `CivicFact`, `WikiActionBar`, `Footer.astro`):** Explicit `Loading…` / `LIVE` / `Unavailable + Retry` states, opt-in map privacy facade, opt-in non-coordinate barangay check, unvarnished provenance stamps, and clear separation between volunteer inbox (`volunteer@betterbagac.org`) and Municipality channels earn immediate institutional trust.

## Priority Issues

1. **[P1] Dark-Mode Contrast Failures & Mobile Top-Bar Tap Targets Below 44px**
   - **What:** In dark mode, the `"Check my barangay"` button in the sticky Location Strip renders with dark muted text on a dark surface (failing contrast and looking disabled), and the dark-mode primary button `:hover` state (`#FCF9F2` on `#C95736` in `src/site/theme.css:54-56`) measures **4.1:1** (below WCAG AA 4.5:1). On mobile (`390×844`), `HotlineBar` emergency links (`911`, `143`, `Part of BetterGov.ph`) are `20px` tall, `"Check my barangay"` is `26px` tall, and the strip prompt truncates mid-word (`"Check if you are in Bagac an..."` / `"Suriin kung nasa Baga..."`).
   - **Why it matters:** Residents in dark mode cannot read the barangay CTA or hover states cleanly, and emergency hotline links (`911` / `143`) must never be `20px` touch targets on a phone.
   - **Fix:** Darken `--dark-primary-hover` in `src/site/theme.css` (e.g. `#B54B2C` or `#AF4729`, ≥4.8:1 with `#FCF9F2`) and set explicit dark-mode foreground/border tokens (`text-ink` / `border-border`) on `[data-barangay-locator]`. Raise mobile tap targets to `min-h-[44px]` (via padding/flex alignment) for `HotlineBar` links and the barangay trigger, and shorten the mobile strip prompt so it never clips mid-word at `390px`.
   - **Suggested command:** `$impeccable harden`

2. **[P1] Stacked Top Chrome (`142px`, `106–110px` Sticky) & Overpacked Hero (`842.66px`) Clip Viewport and Bury `HeroPanorama`**
   - **What:** `HotlineBar` (`36px`) + `Header` (`63px`) + sticky `Location Strip` + cornice (`43px`) consume `142px` at the top (`106px` desktop / `110px` mobile permanently sticky — ~13% of viewport height). Below it, 4 hero cards (`SearchFrame`, `LiveStatusBar`, `heroPhoto`, `Civic Ledger`) push the hero to `842.66px`, clipping the bottom of `Live conditions` and `Civic Ledger` at `1280×800`, burying `HeroPanorama.astro` behind opaque cards, and contributing to a `9,854px` mobile homepage.
   - **Why it matters:** Five simultaneous focal units above the fold compete with the resident's primary errand-search task, permanent `110px` sticky chrome shrinks mobile reading space, and the bespoke Bagac panorama is barely visible.
   - **Fix:** Un-stick the Location Strip (keep only `Header` + `4px` cornice sticky, or move the barangay check into a non-sticky utility row / Location section). Compact `LiveStatusBar` into a slim single-row bar (or move it below the fold) and tighten hero spacing so the entire hero fits cleanly inside `1280×800` and lets `HeroPanorama` breathe behind the headline.
   - **Suggested command:** `$impeccable distill`

3. **[P1] `SearchModal` Modal-Mode Missing Combobox ARIA Wiring + Adjacent Dual `X` Buttons + No `Cmd+K`**
   - **What:** In `SearchModal.tsx`, the desktop inline hero `<Input>` wires `role="combobox"`, `aria-expanded`, `aria-controls`, and `aria-activedescendant`, but the **modal `<Input>`** (used on `/services` and mobile homepage) omits all four attributes. Additionally, typing a query places the `Clear search` (`X`) button directly beside the `Close dialog` (`X`) button, and `Cmd+K` / `Ctrl+K` is not bound alongside `/`.
   - **Why it matters:** Screen-reader users receive zero announcement when arrowing through search results inside the modal; touch/mouse users can accidentally close the modal when trying to clear a typo; power users expect `Cmd+K` / `Ctrl+K`.
   - **Fix:** Mirror `role="combobox"`, `aria-expanded`, `aria-controls={resultsListId}`, and `aria-activedescendant={activeOptionId}` onto the modal `<Input>`. Replace the `Clear` `X` icon with a distinct `"Clear"` text button separated from `Close`, and bind `Cmd+K` / `Ctrl+K` in the global shortcut handler.
   - **Suggested command:** `$impeccable harden`

4. **[P2] Lower-Homepage Redundancy, Low-Contrast Footer Badge, and `/fil` Desktop Overflow Polish**
   - **What:** (a) `Bagac Municipal Hall` photo appears twice on the homepage (`Discover Bagac` card #3 and `Location`); (b) `Location` renders two adjacent map links (`"Open larger map ↗"` and `"View on OpenStreetMap ↗"`); (c) all 14 barangay pills in `Discover Bagac` link to the identical `/government#barangays` anchor; (d) the `"Part of BetterGov.ph"` pill in the `#2B1D14` footer sits low-contrast; (e) on `/fil` desktop, `CivicFact` pill text (`"Hinihintay ang pagpapatunay ng pin..."`) truncates and the 4th quick-errand chip wraps to a second line.
   - **Why it matters:** Duplicated imagery/links erode editorial craft and inflate mobile scroll height; 14 identical destinations frustrate residents expecting per-barangay details; Filipino copy should fit as cleanly as English.
   - **Fix:** Remove the duplicate hall photo and redundant map link from `Location`. Either add `#barangay-<slug>` anchors on `/government` or render the 14 barangays as a compact non-link index with one `"View all 14 barangays →"` CTA. Boost contrast on the footer `BetterGov.ph` pill, and slightly tighten `/fil` quick-errand chip labels/max-width on `CivicFact`.
   - **Suggested command:** `$impeccable polish`

5. **[P2] Design-System Token/Border Drift & Mobile Menu / Dark-Mode Photo Polish**
   - **What:** (a) `<SearchFrame>` uses `border-t-[3px] border-t-accent` on a `3px`-rounded container (`HomePage.astro:239-241`, `SearchFrame.astro:9`), flagged outside the two documented exceptions (`OriginCard`, `HeaderCornice`); (b) dark-mode sun icon in `Header.astro:211` uses literal `text-white` instead of semantic `text-ink`; (c) mobile `<details>` menu opens beneath the sticky strip with no backdrop scrim, visually colliding with `SearchFrame`; (d) bright daytime sky photos glare slightly against dark mode `#16110E`.
   - **Why it matters:** Keeps the Plaza & Baldosa token system strict and gives mobile navigation and dark-mode photography clean separation.
   - **Fix:** Remove the top accent stripe from rounded `<SearchFrame>` (or square its top corners), swap `text-white` for `text-ink` on the sun icon, add a subtle backdrop scrim/elevation to the mobile `<details>` menu, and apply `dark:brightness-[0.92] dark:contrast-[1.03]` on bright showcase photos.
   - **Suggested command:** `$impeccable polish`

## Persona Red Flags

- **Jordan (Bagac resident on a 390px phone):** Loses `142px` immediately to 3 top bars with a truncated `"Check if you are in Bagac an..."` prompt and `20px`/`26px` tap targets; hero search placeholder cuts off mid-phrase (`"Search services, e.g. certificate or"`); opening `Menu` has no scrim and collides with the search card; tapping `Pag-asa` in the 14-barangay strip jumps to the generic `/government#barangays` heading instead of Pag-asa details.
- **Alex (Journalist / CSO researcher on desktop):** `Cmd+K` / `Ctrl+K` does nothing, and inner pages (`/budget`, `/government`) have no header search trigger; `Civic Ledger` is clipped at the bottom of `1280×800`; in `/services` `SearchModal`, clicking `X` to clear a query risks hitting the adjacent `X` that closes the dialog.
- **Sam (Keyboard & screen-reader user):** Arrowing through results in `SearchModal` (modal mode on `/services` and mobile) emits no active-option announcement because `role="combobox"`, `aria-controls`, and `aria-activedescendant` are missing on the modal `<Input>`; dark-mode `"Check my barangay"` button and primary button `:hover` (`4.1:1`) fail contrast; mobile `911`/`143` links are `20px` tall.

## Minor Observations

- **`OriginCard` top-right quarter-circle ring:** Reads slightly like a clipped artifact rather than an intentional engraved ornament; either sharpen it into a deliberate corner motif or remove it.
- **Capiz lattice under `QUICK ERRANDS`:** The `bg-surface/90 px-1` text knockout is faintly visible as a rectangle over the lattice; reducing lattice opacity by ~25% removes the need for a knockout.
- **Hero H1 copy:** `"Welcome to BetterBagac.org"` uses the largest headline slot for a site greeting rather than a resident-task statement (e.g. *"Bagac public services, budgets, and records — in one place"*).

## Questions to Consider

- Does the Location Strip earn permanent sticky real estate on every scroll pixel, or should it be a non-sticky utility bar (or live in the Location section) so only the main navbar stays sticky?
- Are `Live conditions` (weather + USD/PHP) and the Las Casas photo helping a resident finish an errand above the fold, or would compacting/moving `Live conditions` let the whole hero fit `1280×800` and uncover `HeroPanorama`?
- Should the homepage stay a `9,854px` all-in-one civic almanac on mobile, or tighten by trimming duplicate hall imagery/links and non-distinct barangay links?
