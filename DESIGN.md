---
name: BetterBagac
description: A resident-facing civic reading room for the Municipality of Bagac, Bataan, built on the Plaza & Baldosa Las Casas heritage palette.
colors:
  lime-plaster: "#F6F1E7"
  piedra-stone: "#EAE0CE"
  warm-paper: "#FCF9F2"
  narra: "#2B1D14"
  stone-muted: "#5E4B3C"
  stone-rule: "#D6C6AC"
  baldosa-terracotta: "#9A3D24"
  baldosa-press: "#7A2E1A"
  aged-brass: "#B08D4F"
  herb-verified: "#1F5E48"
  toasted-ochre: "#8A4610"
  alert-vermilion: "#B82924"
  civic-blue: "#1D4E89"
  civic-blue-on-dark: "#6FA3E0"
  espresso-dusk: "#2A1B13"
  espresso-ground: "#1D1713"
  smoked-piedra: "#271F19"
  warm-cedar: "#31261F"
  capiz-cream: "#F4ECE0"
  soft-sand: "#C5B49D"
  aged-timber: "#4A3B30"
  lantern-terracotta: "#E07B56"
  lantern-primary: "#B54A2B"
  lantern-primary-hover: "#A03E22"
  lantern-brass: "#D4B06A"
  sage-verified: "#5BB38D"
  warm-ochre: "#E39C4F"
  brick-vermilion: "#9E2520"
  hotline-dark: "#18304D"
  hotline-ink-dark: "#EEF4FB"
  espresso-dusk-dark: "#16110E"
  footer-dark: "#130F0C"
typography:
  display:
    fontFamily: "'Inter Variable', 'Inter', system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "'Inter Variable', 'Inter', system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "'Inter Variable', 'Inter', system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  body:
    fontFamily: "'Inter Variable', 'Inter', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "'Inter Variable', 'Inter', system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.05em"
  mono:
    fontFamily: "IBM Plex Mono, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.02em"
rounded:
  container: "3px"
  control: "2px"
  stamp: "2px"
  circle: "50%"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "32px"
  xl: "48px"
  container: "72rem"
components:
  button-primary:
    backgroundColor: "{colors.baldosa-terracotta}"
    textColor: "{colors.warm-paper}"
    rounded: "{rounded.control}"
    padding: "10px 18px"
  button-primary-hover:
    backgroundColor: "{colors.baldosa-press}"
    textColor: "{colors.warm-paper}"
    rounded: "{rounded.control}"
    padding: "10px 18px"
  card:
    backgroundColor: "{colors.warm-paper}"
    textColor: "{colors.narra}"
    rounded: "{rounded.container}"
    padding: "24px"
  input:
    backgroundColor: "{colors.warm-paper}"
    textColor: "{colors.narra}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
  badge:
    backgroundColor: "{colors.piedra-stone}"
    textColor: "{colors.stone-muted}"
    rounded: "{rounded.stamp}"
    padding: "4px 8px"
  civic-fact-stamp:
    backgroundColor: "{colors.piedra-stone}"
    textColor: "{colors.stone-muted}"
    rounded: "{rounded.stamp}"
    padding: "2px 6px"
---

# Design System: BetterBagac — Plaza & Baldosa

## Overview

**Creative North Star: "Las Casas Heritage Civic Reading Room."**
**Brand direction: "Plaza & Baldosa" — warm plaster and stone underfoot, Narra timber ink,
Baldosa terracotta and Aged Brass accents.**

BetterBagac is a reading room, not a storefront and not a resort brochure. The system borrows
the material calm of Bagac's Las Casas Filipinas de Acuzar heritage streetscape — lime plaster
walls, piedra stone banding, terracotta floor tiles, Narra timber, and capiz-shell window
patterns — and lowers it into a quiet civic desk where a resident can sit with one service, one
contract row, one ordinance, or one figure and leave knowing where it came from. Bagac's local
*Lumbak + Tagak* (twin coastal hills and white herons) and *Bakaw* mangrove folklore are used as
restrained engraved motifs, never as spectacle.

The palette and typography are declared once in `src/site/theme.css`, mapped into Tailwind CSS
v4 through `@theme inline` in `src/styles/global.css`, and bound to the local shadcn/ui tokens
used inside interactive islands. `src/core/` consumes only semantic variables and never
contains Bagac copy or hex literals; the Plaza & Baldosa expressions live in `src/site/`. The
voice is plain and neighborly. Bilingualism is a visual constraint: Filipino strings run longer
than English, so components are sized for the longer language first, and no headline, chip, or
button depends on English word lengths.

**Key Characteristics:**
- Warm lime-plaster ground with alternating Piedra Stone and Warm Paper surfaces.
- Baldosa Terracotta as the single active accent; Aged Brass as decorative trim only.
- Two type families with strict jobs: Inter Variable (headings, body, and UI) and
  IBM Plex Mono (IDs, fiscal years, dates, provenance stamps).
- Architectural precision at 3px / 2px corners plus true 50% circles; zero resting shadows on
  content cards.
- Minimal engraved motifs from `src/site/motifs/`: 4px terracotta cornice, Capiz search frame,
  *Lumbak + Tagak* divider, and the *OriginCard* folklore marginalia.
- Every surface legible at 4.5:1 for text, before any aesthetic question is asked.

## Colors

The active palette lives in `src/site/theme.css` (`--bg-ground`, `--bg-band`, `--bg-surface`,
`--ink`, `--ink-muted`, `--border`, `--accent`, `--accent-hover`, `--accent-brass`,
`--status-ok`, `--status-warn`, `--status-alert`) and is mirrored into the
`src/site/municipality.config.ts` chart palette.

### Primary

- **Lime Plaster** (`#F6F1E7`, `--bg-ground`): the primary reading ground and page background.
  Warm, paper-like, easy on long reading sessions.
- **Piedra Stone** (`#EAE0CE`, `--bg-band`): alternating section bands, the hero ground, the
  sticky header's active/hover fills, and quiet inset panels.
- **Warm Paper** (`#FCF9F2`, `--bg-surface`): cards, tables, popovers, forms, and the reading
  surface that sits on the ground.
- **Narra** (`#2B1D14`, `--ink`): primary ink for headings, body copy, table text, and the
  footer ground. A dark timber, never pure black.
- **Stone Muted** (`#5E4B3C`, `--ink-muted`): secondary text, captions, breadcrumbs, metadata,
  dates, and labels.
- **Stone Rule** (`#D6C6AC`, `--border`): 1px structural hairlines for cards, tables, and
  dividers.

### Accent & Heritage Marks

- **Baldosa Terracotta** (`#9A3D24`, `--accent`): the single primary accent — primary
  buttons, active controls, link hover, focus borders, and the 4px header cornice.
- **Baldosa Press** (`#7A2E1A`, `--accent-hover`): pressed and hover state for terracotta
  actions. Never a resting color.
- **Aged Brass** (`#B08D4F`, `--accent-brass`): decorative engraved motif strokes, fine
  cornice accents, and the OriginCard corner ring. Never body text.

### Status

- **Herb Verified** (`#1F5E48`, `--status-ok`): verified provenance dots, completed DPWH
  projects, and confirmed records.
- **Toasted Ochre** (`#8A4610`, `--status-warn`): ongoing projects, partial-service notices,
  and records awaiting verification.
- **Alert Vermilion** (`#B82924`, `--status-alert`): emergency hotline strip, destructive
  states, and error alerts only. Never brand emphasis.

### Dark Mode — Gruvbox Espresso

BetterBagac supports automatic system dark mode (`color-scheme: light dark`, CSS `light-dark()`
with `prefers-color-scheme` fallback) plus a two-state header toggle backed by `<meta name="color-scheme">`
and `localStorage` (`portal-color-scheme`), with zero white flash on load. All dark tokens live
strictly in `src/site/theme.css`:

- **Surfaces:** Roasted Espresso ground (`#1D1713`), Smoked Piedra band (`#271F19`), Warm Cedar
  card surface (`#31261F`), deep footer ground (`#130F0C`), Aged Timber border (`#4A3B30`).
- **Ink:** Capiz Cream primary (`#F4ECE0`, 14.3:1 on ground), Soft Sand muted (`#C5B49D`, 8.2:1).
- **Accent split for AA contrast:** Lantern Terracotta (`#E07B56`, hover `#EC9370`) for links,
  focus rings, and active text; deep Terracotta (`#B54A2B`, hover `#A03E22`, >5.4:1) with `#FCF9F2` text
  for solid primary buttons (`--primary`). Lantern Brass (`#D4B06A`) for decorative rules/cornice.
- **BetterGov civic-blue network layer:** Civic Blue (`#1D4E89` light / `#18304D` dark) for the
  top hotline & network utility strip, with `#6FA3E0` (`--civic-blue-on-dark`) for the network
  indicator dot on dark footer surfaces.
- **Status:** Sage Herb verified (`#5BB38D`), Warm Ochre warning (`#E39C4F`), deep Brick Vermilion
  emergency strip (`#9E2520`) with `#FCF9F2` text.
- **Assets & charts:** Header swaps cleanly to `siteConfig.assets.logoWhite` via pure CSS
  `.theme-light-only` / `.theme-dark-only`; `StatsCharts.tsx` reads computed `--ink-muted` and
  `--border` on scheme changes.

### Chart Palette

`src/site/municipality.config.ts` owns `chartPalette` in draw order so charts stay aligned
with the Plaza & Baldosa palette:

1. Baldosa Terracotta `#9A3D24`
2. Narra `#2B1D14`
3. Herb Verified `#1F5E48`
4. Aged Brass `#B08D4F`
5. Civic Slate `#3D5A6C`
6. Clay `#C26D3A`
7. Stone Muted `#5E4B3C`
8. Sage `#7A8C6E`

### Named Rules

**The Single Accent Rule.** Baldosa Terracotta is the only active brand accent. Aged Brass is
trim and motif stroke only; status colors describe a record's state, never the brand's mood.
Never scatter raw hex values in components — consume the semantic variables.

**The Flat-at-Rest Rule.** Content cards, tables, and panels rest flat on Warm Paper with a 1px
Stone Rule border. Depth comes from Lime Plaster / Piedra Stone banding and 2px Narra rule
dividers, not resting shadows.

## Typography

Self-hosted via `@fontsource`, imported in `src/styles/global.css`:

- **Display, Body & UI — Inter Variable** (`@fontsource-variable/inter`, `--font-display`,
  `--font-body`): crisp, high-legibility neo-grotesque sans-serif for headings (`700` bold,
  `-0.02em` tracking, `text-wrap: balance`), body copy, navigation, controls, tables, and
  labels. Use `font-variant-numeric: tabular-nums` (`tabular-nums`) for figures, fees,
  populations, fiscal amounts, and peso columns so values do not wobble.
- **Identifiers & Stamps — IBM Plex Mono** (`@fontsource/ibm-plex-mono`, `--font-mono`):
  record IDs, contract IDs, fiscal years, dates, and provenance stamps
  (`BLGF · 2026-11-09`, `Source pending verification`). Never used for reading paragraphs
  or stacked eyebrow kickers above headings.

### Hierarchy

- **Display** (Inter Variable 700, `2.5rem`–`3rem`/40–48px, `-0.02em` tight): homepage hero
  and major page titles.
- **Headline** (Inter Variable 700, `1.5rem`–`2rem`, `-0.02em`): section headings and card
  group titles.
- **Title** (Inter Variable 700, `1.125rem`–`1.5rem`): card titles and subsection headings.
- **Body** (Inter Variable 400, `1rem`/16px, 1.6): reading copy, capped near 70ch.
- **Label** (Inter Variable 600 or IBM Plex Mono 500, `12px` / `0.75rem` minimum floor,
  uppercase with `0.06em`–`0.08em` tracking): badges, stamps, and table column headers.
  Uppercase is reserved for labels and never used for sentences or heading eyebrows.

### Named Rules

**The Two-Face Rule.** Inter Variable for headings, reading, and UI; IBM Plex Mono for
identifiers, dates, and provenance stamps. No other typeface is introduced.

**The Honest Figure Rule.** Every comparable number (fees, populations, contract amounts,
dates) is set in tabular figures and paired with its source or provenance stamp.

## Layout

A centered reading column (`max-w-6xl`, 72rem / 1152px) with `16px` (`px-4`) gutters on
mobile. Prose is capped near `max-w-3xl` / `max-w-prose` for legibility. Interior layouts use
CSS grid: a main column with an optional `18rem` sidebar from `lg`, 2-up from `sm`, and
single-column fallback on narrow screens. Vertical rhythm follows an 8 / 16 / 24 / 32 / 48px
scale: sections use `py-8`–`py-10`, cards use `p-4`–`p-6`, related fields are `8px` apart and
separated from the next group by `24px`.

A sticky header sits over the page with a 4px Baldosa cornice band beneath it. The header
carries the logo, desktop navigation, a Transparency `<details>` menu (Budget overview +
external Public record ↗), and an always-visible `EN | FIL` static language toggle. When a
barangay lookup endpoint is configured, a slim full-width sticky location strip renders
directly below the main navbar row (inside the sticky wrapper, above the cornice): a MapPin
icon and opt-in prompt/status on the left (shortened on mobile so it never truncates), and a
`Check my barangay` button on the right (compact `28px` visual height on mobile with an
expanded hit area so the strip stays slim). The strip collapses
smoothly via a CSS grid-row transition when scrolling down past `80px`, stays tucked during
slow upward reading nudges, and reappears near the top (`<=48px`) or on deliberate/fast upward
scrolls (and never hides while focused, checking, or when the mobile menu is open). It shifts
its border, soft status fill, and icon tint for inside-municipality, outside,
denied/unavailable, and unsupported states while keeping high-contrast primary ink on the
status copy in both light and dark modes, persists only the resolved status text in session
storage (never coordinates), and truncates long barangay names with a full-text title. On small screens, navigation collapses
into a CSS-only `<details>` menu with an overlay shadow while `EN | FIL` stays visible.
Bands alternate Lime Plaster, Piedra Stone, and Warm Paper to carry structure without rules
or shadows.

## Elevation & Depth

Flat at rest across all content. Cards are Warm Paper rectangles with a single 1px Stone Rule
border; depth comes from tonal banding (Lime Plaster, Piedra Stone, Warm Paper) and 2px Narra
rules. Hover lifts interactivity with a border swap to Baldosa Terracotta (`#9A3D24`) and
subtle fill movement toward `#FFFFFF`, not a drop shadow. Overlays (popovers, search dialog)
use a border and a restrained shadow only because they must detach from the page they cover.

Focus rings are a crisp `2px` Baldosa Terracotta outline with `2px` offset, or
`ring-2 ring-[var(--accent)] ring-offset-2`. Transitions are short (`duration-150` / 120ms)
color and border changes. There are no scroll-hiding reveal animations, parallax effects, or
glassmorphism.

## Shapes

**The Three-Step Rule.** Corners stay on three steps, with 50% reserved for true circles:

- **Containers / cards:** `3px` (`--radius-container`)
- **Controls (buttons, inputs, tabs) and stamps/badges:** `2px` (`--radius-control` /
  `--radius-stamp`)
- **Circles:** `50%` only for true round objects — status dots, step numbers, decorative rings

Nested elements take the same step as their role, not a smaller one. Borders are 1px Stone Rule
or 2px/4px accent rules where specified. Colored side stripes above 1px never stand in for
category or state except the specified OriginCard 4px terracotta rule and the 4px header
cornice.

## Motifs & Components

### Bagac Motif Pack (`src/site/motifs/`)

- **HeaderCornice.astro** — the 4px Baldosa Terracotta cornice band beneath the sticky header,
  with a fine Aged Brass repeating tick pattern; rendered by `Header.astro` (enabled by
  `showCornice`).
- **SearchFrame.astro** — a subtle Capiz-shell window-lattice backdrop (SVG geometric lattice
  in low-opacity Stone Rule and Aged Brass) framing only the homepage errand counter search
  area.
- **MotifDivider.astro** — an engraved *Lumbak + Tagak* section divider: thin Stone Rule and
  Aged Brass horizontal lines flanking minimalist twin coastal hills, a soaring heron silhouette,
  and a Bagac Bay horizon wave in Narra, Aged Brass, Baldosa Terracotta, and Bagac Bay coastal
  slate (`--coastal`) with a `12px` bilingual caption. Used as a quiet section divider on the
  homepage.
- **OriginCard.astro** — the bilingual "Why It's Called Bagac" marginalia card rendered from
  the `history` collection's `originCard`: Warm Paper, 3px container radius, 4px terracotta left
  rule, brief corner ring, body copy in Stone Muted, and a mono stamp reading
  `Local Folklore · Oral History` / `Lokal na Kuwentong-Bayan · Oral na Kasaysayan`.

### Buttons

- **Primary:** Baldosa Terracotta fill with Warm Paper text, 2px control radius, 2px
  transparent border, padding ~`10px 18px`, 14px label at 500/600 weight. Hover/press swaps to
  Baldosa Press (`#7A2E1A`).
- **Secondary/outline:** Warm Paper fill, Narra/ink text, 1px Stone Rule border; hover borders
  Baldosa Terracotta and text turns terracotta.
- **Focus:** visible 2px terracotta ring with offset; disabled states use reduced opacity and
  `not-allowed`.

### Cards & Stamps

- **Cards:** Warm Paper, 3px radius, 1px Stone Rule, `16–24px` padding, no resting shadow;
  clickable cards hover to a terracotta border.
- **Service cards:** show bilingual title/description, category/office, and an explicit
  `Online / Filipizen ↗` stamp for external billing services; internal cards link to
  `/service-details/<slug>`.
- **CivicFact stamp:** a quiet inline mono pill on Piedra Stone with a 1.5px status dot (Herb
  Verified for sourced facts, Toasted Ochre for pending/unverified-legacy), 2px stamp radius,
  and terracotta hover. Clicking/tapping opens the one shared `CivicFactPopover` island.
- **Online / status badges:** 2px radius, 10–12px uppercase mono/sans label, on a soft tint of
  their own hue; never a solid bright chip.

### Navigation & Wiki Action Bar

- **Header:** Lime Plaster ground, 1px Stone Rule bottom border, sticky, logo at left,
  primary links (`Services`, `Government`, `Statistics`), Transparency `<details>` dropdown,
  secondary links (`Legislative`, `Data sources`, `Contact`), and static `EN | FIL` toggle.
  Active pages use a Piedra Stone fill with terracotta text; no underline decoration.
- **WikiActionBar:** compact Piedra Stone strip at the top of content pages with
  `Read · Edit this page · View history · Report issue`, linking to GitHub blob/edit/history/
  issue URLs built from the record's exact file path.
- **Mobile menu:** CSS-only `<details>` with full-width stacked links; language toggle remains
  visible outside the menu.

### Data Tables & Charts

- **Tables:** full-width, Warm Paper surface, mono uppercase column headers in Stone Muted,
  right-aligned tabular figures, 1px Stone Rule row dividers, Piedra Stone row hover. Status
  cells use the Herb Verified / Toasted Ochre / outline badge system.
- **DPWH table island:** shadcn-style Tabs (`All`, `Roads & Bridges`, `Flood Control`,
  `Buildings`, `Water Supply`), text filter input, tabular peso cost column, per-row
  `<CivicFact>` provenance trigger, and "Load more" pagination.
- **Charts (`StatsCharts` island):** Chart.js bar/line charts using the 8-color chart palette,
  visible axes in Stone Muted tones, tabular tooltips, and no hardcoded fallback values.
- **LiveStatusBar island:** honest `Loading…`, timestamped `Live`, and `Unavailable` + `Retry`
  states for Open-Meteo weather and Frankfurter USD→PHP.

### Service Directory Grid

Homepage and `/services` present the service categories as a responsive card grid (`1` / `2` /
`3` / `4` columns) of Warm Paper cards (`3px` radius, `1px` Stone Rule border, `16px` gap).
Each card is crowned by `DirectoryCardFrieze` (`src/site/motifs/DirectoryCardFrieze.astro`) — a
Bagac architectural & craft header frieze rotating geometric patterns (*Machuca* encaustic
baldosa tile, *Solihiya* octagonal rattan cane weave, *Sawali* bamboo twill weave, *Capiz*
window lattice, *Calado* carved transom, *Piedra* stone arcade, *Bakaw* mangrove chevron, and
*Bay* wave horizon) holding a framed Warm Paper icon medallion and tabular mono count stamp, above a clean Warm Paper body with the category name, description, and right-arrow
affordance. Every card links to its category page; no dead cells.

### OriginCard / Folklore Card

The OriginCard is the one wide terracotta left-rule exception. It explicitly stamps the content
as local folklore and oral history, never presenting *Lumbak + Tagak* or *Bakaw* etymology as
official record.

## Do's and Don'ts

### Do:

- **Do** consume tokens from `src/site/theme.css` through Tailwind utilities and shadcn
  variables rather than scattering hex values.
- **Do** keep `src/core/` free of Bagac copy, Bagac hex literals, and cultural imagery; put all
  municipality expression in `src/site/`.
- **Do** keep corners on the 3px / 2px / 50% scale and keep content cards flat at rest.
- **Do** size components for the longer Filipino string, then check English.
- **Do** give every figure a visible source/provenance stamp and date near it.
- **Do** keep text contrast at 4.5:1 and make focus rings clearly visible.
- **Do** keep static reading pages 0-KB-JS and hydrate only the focused React islands.

### Don't:

- **Don't** imply affiliation with the Municipality of Bagac, the LGU, or Las Casas Filipinas
  de Acuzar; this is an independent volunteer reading room.
- **Don't** add resting shadows to interior cards or use glassmorphism/gradient text as
  decoration.
- **Don't** introduce a second serif, a fourth typeface, or use IBM Plex Mono as body copy.
- **Don't** use Aged Brass or status colors as body text or brand fills; keep them to trim,
  motifs, and states.
- **Don't** use Alert Vermilion except for emergency hotlines, errors, and destructive actions.
- **Don't** add scroll-hiding reveal animations or animate for its own sake.
- **Don't** wrap static reading pages in React roots or ship Chart.js / DPWH table bundles to
  legal, accessibility, sitemap, government, or data-sources pages.
- **Don't** fabricate civic facts, Filipino translations, or folklore claims; mark partial or
  pending verification instead.
