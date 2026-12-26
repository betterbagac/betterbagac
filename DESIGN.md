---
name: BetterBagac
description: A resident-facing civic reading room for the Municipality of Bagac, Bataan, built on a coastal Bagac palette.
colors:
  sea-navy: "#0a3d5c"
  sea-navy-dark: "#062a41"
  sea-mid: "#0f5375"
  sea-deep: "#06364f"
  sea-glass: "#7eb8b0"
  flag-yellow: "#fcd116"
  flag-ink: "#6b5000"
  narra: "#5b3a24"
  verified-green: "#0A7C5E"
  alert-red: "#D62828"
  reference-blue: "#0B5C8F"
  marker-amber: "#F77F00"
  marker-amber-ink: "#9A4E00"
  reading-white: "#FFFFFF"
  shore: "#f7f2e8"
  shore-edge: "#e8dcc6"
  hairline: "#e7e1d6"
  ink: "#1A1A1A"
  ink-muted: "#666666"
  night-watch: "#052a3d"
  slate-footer: "#1A1A1A"
typography:
  display:
    fontFamily: "Inter, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Inter, sans-serif"
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Inter, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Inter, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.05em"
rounded:
  container: "6px"
  control: "4px"
  chip: "2px"
  circle: "50%"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "32px"
  xl: "48px"
  container: "1200px"
components:
  button-primary:
    backgroundColor: "{colors.sea-navy}"
    textColor: "{colors.reading-white}"
    rounded: "{rounded.control}"
    padding: "11px 22px"
  button-primary-hover:
    backgroundColor: "{colors.sea-navy-dark}"
    textColor: "{colors.reading-white}"
    rounded: "{rounded.control}"
    padding: "11px 22px"
  button-secondary:
    backgroundColor: "{colors.reading-white}"
    textColor: "{colors.sea-navy}"
    rounded: "{rounded.control}"
    padding: "11px 22px"
  card:
    backgroundColor: "{colors.reading-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.container}"
    padding: "24px"
  input:
    backgroundColor: "{colors.reading-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px"
  badge:
    backgroundColor: "{colors.shore}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.chip}"
    padding: "4px 8px"
  chip:
    backgroundColor: "{colors.shore}"
    textColor: "{colors.sea-navy}"
    rounded: "{rounded.chip}"
    padding: "6px 12px"
---

# Design System: BetterBagac

## Overview

**Creative North Star: "The Municipal Reading Room."**
**Brand direction: "Coast leads, Las Casas supports."**

BetterBagac is a reading room, not a storefront. The system treats every page as a counter where
a resident can sit down with one thing — a service, a contract row, an ordinance, a figure — and
leave knowing where it came from. The active brand layer is `public/assets/css/theme.local.css`,
loaded after the base stylesheets, paired with the palette and configuration in
`src/data/site.config.ts`. The Bagac coast leads: Sea Navy and Sea Deep carry structure, Sea
Glass draws faded contour lines, and a warm Shore ground carries reading. Las Casas supports
rather than replaces that coastal civic system: a plaster-like Shore wall and a Narra timber eave
sit inside the reading room instead of becoming a separate historical theme.

The voice is plain and neighborly. Type is one family at honest sizes, never decoratively
scaled; spacing is tight within a group and generous between them, so a section reads as a
paragraph rather than a card grid. Flag Yellow is used the way a librarian uses a highlighter:
a small mark that points at one thing, never a surface, never a paragraph. Narra is timber trim,
not text. Nothing is glossy, nothing floats, and nothing is animated for its own sake — the room
is already loud enough with the material it holds.

Bilingualism is a visual constraint, not a feature: Filipino strings run longer than English
ones, so components are sized for the longer language first, and no headline, chip, or button
may depend on English word lengths.

**Key Characteristics:**
- Coast-led palette: Sea Navy family for structure, warm Shore paper for reading, Sea Glass for
  contour and chart accents, Flag Yellow as a mark only, Narra as timber trim.
- Flat at rest across standard content, with one shipped exception: the home hero search panel
  is a Shore plaster wall under a Narra timber eave with an elevated shadow on desktop,
  collapsing below 768px.
- Three corner steps only — container, control, chip — plus true circles.
- One type family in five roles; hierarchy from weight and size, never a second face.
- Every surface legible at 4.5:1 for text, before any aesthetic question is asked.

## Colors

A coastal civic palette: cool Sea Navy for structure, warm Shore paper for the reading ground,
Sea Glass for contour and chart accents, Flag Yellow as a decorative mark, and Narra as heritage
timber trim. `theme.local.css` overrides the base `:root` tokens for the active brand; tertiary
status colors are inherited from `style.css`.

### Primary
- **Sea Navy** (`#0a3d5c`, `--color-primary`): the structural color. Site title, links, table
  headers, icon color, primary buttons, and focus borders. It carries large areas such as table
  heads and structural bands without losing its authority.
- **Sea Navy Dark** (`#062a41`, `--color-primary-dark`): the pressed state of Sea Navy. Hover on
  primary buttons and active links. Never a resting color.
- **Sea Mid** (`#0f5375`, `--color-secondary`): the second structural stop. Used alongside Sea
  Navy in pairings and charts, and on secondary structural surfaces.
- **Sea Deep** (`#06364f`, `--sea-deep`): the home hero's water band. Deeper than Sea Navy so
  the hero reads as a distinct coastal stage rather than another page header.
- **Sea Glass** (`#7eb8b0`, `--sea-glass`): faded contour lines along the foot of the hero and a
  chart series color. An illustrative accent, not body text.

### Accent / Heritage Marks
- **Flag Yellow** (`#fcd116`, `--flag`): a decorative mark, never body text. The shipped use is
  the 40px × 3px underline under `.home-section-header h2`. It may cover a small decorative
  element — a badge, rail, underline, or icon — and never a card, band, or paragraph.
- **Flag Ink** (`#6b5000`, `--flag-ink`): readable yellow-brown text on light paper when a
  yellow accent must carry words.
- **Narra** (`#5b3a24`, `--narra`): the timber eave accent above the home hero search wall, and
  the source of the warm `rgba(91, 58, 36, ...)` tints on the hero's quick-link tags. Heritage
  trim, not body copy.

### Tertiary Status (inherited from style.css)
- **Verified Green** (`#0A7C5E`): confirmation and completion — verified records, open offices,
  completed process steps, progress fills. Deep enough to hold white text at 4.5:1.
- **Alert Red** (`#D62828`): emergency and destructive context only — hotline bar, required-field
  marks, download formats. Never used for brand emphasis.
- **Reference Blue** (`#0B5C8F`): informational metadata — source notes, dates, neutral badges.
  Cooler and quieter than Sea Navy so it reads as annotation rather than structure.
- **Legacy Marker Amber** (`#F77F00`) and **Marker Amber Ink** (`#9A4E00`): base tokens
  (`--color-accent`, `--color-accent-ink`) that remain unoverridden in `style.css`. Use them
  only where legacy components still reference them; new brand emphasis uses Flag Yellow / Flag
  Ink or Sea Navy.

### Neutral
- **Reading White** (`#FFFFFF`): the page itself and every standard card surface.
- **Shore** (`#f7f2e8`, `--color-bg-alt` / `--shore`): the warm paper ground. Alternating
  section bands, table row hover, inset panels, and the resting fill for chips and badges. It is
  also the plaster-wall color of the home hero search panel. Depth here comes from tone, not
  shadow.
- **Shore Edge** (`#e8dcc6`, `--shore-edge`): the 1px outline of the hero's plaster search wall.
- **Hairline** (`#e7e1d6`, `--color-hairline`): the 1px border that separates a card from the
  page.
- **Ink** (`#1A1A1A`): body text and headings inside content. Never pure black.
- **Ink Muted** (`#666666`): secondary text — descriptions, captions, breadcrumbs, timestamps.
  The floor of the neutral scale; nothing lighter carries body copy.
- **Night Watch** (`#052a3d`, `--color-night-watch`): the live information strip under the
  header (rates, weather, date/time). Darker than the hero so the strip reads as instrumentation,
  not content.
- **Slate Footer** (`#1A1A1A`): the footer ground, with white at 50–80% opacity for its text.

### Chart Palette
`src/data/site.config.ts` owns `chartPalette`, the categorical series colors in draw order:

1. Sea Navy `#0A3D5C`
2. Flag Yellow `#FCD116`
3. Verified Green `#0A7C5E`
4. Reference Blue `#0B5C8F`
5. Sea Mid `#0F5375`
6. Sea Glass `#7EB8B0`
7. Narra `#5B3A24`
8. Flag Yellow, deep `#C9A227`
9. Reference Blue, light `#8CACF3`
10. Flag Ink `#9A4E00`

Charts render to a canvas, so they cannot read CSS custom properties; keeping the ramp in
`site.config.ts` is what keeps a fork's charts aligned with the CSS palette.

### Named Rules
**The Flag Rule.** Flag Yellow is a mark, not a surface or body text. It may appear as a small
decorative element such as the 40px section-heading underline, never as a card, band, or
paragraph. If yellow has to carry words, the words are set in Flag Ink. Narra is timber trim,
not reading copy.

**The Two-Temperature Rule.** Structure is always cool Sea Navy; the reading ground is always
warm Shore. Attention marks use the Flag Yellow / Flag Ink family; status greens and reds
describe a record's state, never the brand's mood.

## Typography

**Display Font:** Inter (with `sans-serif`)
**Body Font:** Inter (with `sans-serif`)

**Character:** one family, five roles, no exceptions. Inter's tall x-height keeps Filipino and
English copy equally readable at 14–16px, and its tabular figures keep a 118-row contract table
from wobbling. Hierarchy is built by weight and size — 700 for headings, 600 for controls and
labels, 400 for reading — never by a second typeface.

### Hierarchy
- **Display** (700, `2.5rem`/40px, 1.2, −0.02em): page and hero headlines. Centered only inside
  the hero band; left-aligned everywhere else.
- **Headline** (700, `2rem`/32px, 1.2): section headings and page-header titles.
- **Title** (700, `1.5rem`/24px, 1.2): card titles, subsection headings.
- **Body** (400, `1rem`/16px, 1.6): all reading copy, capped near 70ch inside `.container`.
- **Label** (600, `0.75rem`/12px, 0.05em tracking, uppercase): badges, overline labels, table
  column headers, stat captions. Uppercase is reserved for labels and never used for sentences.

### Named Rules
**The Single Voice Rule.** One family carries every role, in both languages. A second face — a
serif for headings, a mono for numbers — is out of scope for this system; if hierarchy is not
reading clearly, fix the size and weight steps.

**The Honest Figure Rule.** Numbers that a resident may compare (fees, populations, contract
amounts, dates) are set in tabular figures and never letter-spaced.

## Layout

A single 1200px reading column (`.container`) with 24px gutters, centered, on every page. Content
inside it either runs full width (prose, tables) or splits into an auto-fitting grid — 2-up from
300px, 3-up from 250px, 4-up from 200px — so cards reflow without a bespoke breakpoint per page.

Vertical rhythm comes from a five-step spacing scale: 8 / 16 / 24 / 32 / 48px. A section is 48px
of padding above and below its band; a card is 24px internally; a group of related fields is 8px
apart and 24px from the next group. Space above a heading always exceeds the space below it, so a
heading binds to its paragraph rather than floating between blocks.

Bands alternate Reading White and Shore to carry the page's structure without adding rules or
shadows. The header is sticky (white, hairline shadow), the live information strip sits below it
in Night Watch, and the footer closes the page in Slate Footer.

Responsive behavior is compositional, not merely narrower: the service sidebar drops from 2/1
columns to a single column below 991px, and multi-column card grids fall to one column below
768px. Type steps down at 575px rather than shrinking uniformly.

## Elevation & Depth

Flat at rest across standard content, lifted on interaction. Interior cards are Reading White or
Shore rectangles separated by a single Hairline border; depth comes first from tone and border
weight. Shadows respond to a pointer, focus, or sticky chrome over scrolling content, and should
be tinted with Sea Navy rather than neutral black where updated.

### Shipped Hero Treatment
The home hero is the one composed exception, defined in `public/assets/css/theme.local.css`:

- **Water band:** `.home-hero-v2` uses Sea Deep (`--sea-deep`) as its ground.
- **Contour lines:** `.home-hero-v2::before` lays faded Sea Glass contour lines along the bottom
  190px of the hero, drawn from a Sea Glass data-URI SVG at 0.1–0.32 stroke opacity and masked
  to fade upward.
- **Plaster wall:** on desktop, `.home-hero-v2-search` is a Shore (`--shore`) panel with a 1px
  Shore Edge border, a 2px chip radius, 32px internal padding, and an elevated shadow
  (`0 24px 48px rgba(3, 24, 36, 0.32)`). The search box inside the wall removes its own shadow.
- **Timber eave:** `.home-hero-v2-search::before` places a Narra timber eave across the top of
  the wall (10px tall, top −2px, overhanging 18px each side) with its own shadow
  (`0 8px 18px rgba(3, 24, 36, 0.4)`).
- **Mobile collapse:** below 768px, the wall drops to a transparent, borderless panel with no
  shadow and zero padding, while the Narra eave stays as a shorter 8px strip with a smaller
  shadow.
- **Section mark:** `.home-section-header h2` carries a 40px × 3px Flag Yellow underline mark
  offset 10px below the heading text.

### Shadow Vocabulary
- **Hairline rest** (`box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05)`): the sticky header only. The
  smallest shadow in the system.
- **Panel rest** (`box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1)`): dropdown menus and overlays that
  must detach from the page because they cover it.
- **Card lift** (`box-shadow: 0 4px 16px rgba(0, 50, 160, 0.1)`): hover on a clickable card,
  paired with a 2–4px translate. The base stylesheet still carries a legacy blue tint; the
  intended direction is a Sea Navy tint (see Known Drift).
- **Focus ring** (`box-shadow: 0 0 0 3px rgba(0, 50, 160, 0.1)`): focus on inputs together with
  a Sea Navy border. The tint is still legacy blue in the base stylesheet.
- **Hero wall** (`box-shadow: 0 24px 48px rgba(3, 24, 36, 0.32)`): desktop home search panel
  only.
- **Hero eave** (`box-shadow: 0 8px 18px rgba(3, 24, 36, 0.4)`; `0 6px 12px rgba(3, 24, 36, 0.35)`
  on mobile): the Narra timber eave only.

### Named Rules
**The Flat-at-Rest Rule.** Except for the shipped home hero plaster wall and Narra eave, a
surface at rest has a border, not a shadow. If depth is needed without interaction, use a Shore
fill or a 1px Hairline — never a resting drop shadow.

**The One Lift Rule.** Hover may raise a card by 2–4px and deepen its shadow; nothing else moves.
No parallax, no scale, no shadow that appears on content the pointer is not over. The hero's
resting shadow belongs to the hero composition, not to interior cards.

**The Hero Exception Rule.** The Sea Deep water band, Sea Glass contour lines, Shore plaster
wall, and Narra timber eave are hero-only treatments. They do not spread to page headers or
interior cards.

## Shapes

Three corner steps, no exceptions: containers and cards at 6px, controls (buttons, inputs,
selects) at 4px, chips and badges at 2px. Perfect circles (50%) are reserved for genuinely round
objects — step numbers, icon buttons, status dots, avatars. The hero search wall uses the 2px
chip step.

The tightening is deliberate: the room reads as printed material rather than as an app.
Rectangles with a slight soften hold dense tables and long list rows better than 12–16px cards,
and the smaller step keeps nested shapes from looking inflated. Nested elements take the same
step as their role, not a smaller one: a badge inside a card is still 2px.

Borders are 1px Hairlines or Sea Navy at focus. A 2px border is reserved for the outline button
family, and no surface uses a colored side stripe as its identity — state is carried by fill,
border color, or a leading icon.

### Named Rules
**The Three-Step Rule.** 6 container, 4 control, 2 chip, plus true circles. If a value is not on
this list, it is a defect, not a variation.

**The No-Stripe Rule.** A colored left or right border above 1px never stands in for state or
category. Use the fill, the border color, or the icon.

## Components

### Buttons
- **Shape:** 4px control radius, 2px transparent border that becomes the outline color, 11px/22px
  padding, 14px label at 600 weight, 8px icon gap.
- **Primary:** Sea Navy fill with Reading White text; hover presses to Sea Navy Dark, lifts 2px,
  and deepens the blue-tinted shadow. Always a single primary action per view.
- **Secondary:** Reading White fill, Sea Navy text, 20%-opacity Sea Navy border; hover adds a 4%
  Sea Navy wash and a full-strength border.
- **Small:** 7px/14px padding at 13px when a button sits inside a card or a table row.
- **Disabled:** 45% opacity, `not-allowed` cursor, no lift, no shadow.

### Chips (hotline and quick-link pills)
- **Style:** translucent white on the red hotline bar, Shore on white, 2px radius, 4–6px vertical
  padding, one leading icon at 12px, white or Sea Navy text. Inside the hero plaster wall, the
  quick-link tags use a warm Narra tint (`rgba(91, 58, 36, 0.07)`) with Sea Navy text.
- **State:** hover raises the translucent fill and lightens the text; hero quick links deepen
  the warm tint to 0.13 and add a 0.2 Narra border. Chips are never selected toggles — they are
  destinations.

### Cards / Containers
- **Corner Style:** 6px.
- **Background:** Reading White on white or on Shore bands.
- **Shadow Strategy:** none at rest (see Elevation & Depth).
- **Border:** 1px Hairline; hover swaps the border to Sea Navy on clickable cards.
- **Internal Padding:** 24px at rest, 16px when a card sits in a dense list.

### Inputs / Fields
- **Style:** Reading White, 1px Hairline border, 4px radius, 12px padding, 16px text, Ink color;
  placeholders in Ink Muted (never a lighter grey).
- **Focus:** Sea Navy border plus a 3px Sea Navy 10%-opacity ring; the outline is removed only
  because the ring replaces it. Inside the hero plaster wall, the search box uses a
  Narra-tinted border (`rgba(91, 58, 36, 0.18)`, focus 0.4) and no shadow.
- **Error / Disabled:** a disabled field drops to Shore with Ink Muted text and `not-allowed`
  cursor; the required marker is Alert Red and is never the only signal.

### Navigation
- **Header:** white, sticky, 16px vertical padding, hairline shadow. Site title in Sea Navy at
  24px/700 with the logo to its left, tagline beneath in Ink Muted at 14px.
- **Links:** Ink at 500 weight, 24px gaps, hover and active both resolve to Sea Navy; the
  current section is state, not decoration, so no underline or bar is added.
- **Dropdowns:** white panel, 6px radius, 4px/8px shadow, 220px minimum width, Shore hover row.
  Open on hover and on focus-within so keyboard users reach the same items.
- **Mobile:** a single menu toggle replaces the row; the language selector stays visible because
  switching language is a primary action, not a settings detail.

### Data Tables
- **Style:** full-width, collapsed borders, Sea Navy header row with Reading White 600-weight
  labels, 16px cell padding, hairline row dividers, Shore row hover. Numbers align right in
  tabular figures; text stays left.

### Badges
- **Style:** 2px radius, 12px uppercase 600 label, 4px/8px padding, on a 10%-strength tint of its
  own hue (green on green, amber on amber, blue on blue). Text is always the ink variant of that
  hue, never the mid-tone.

## Do's and Don'ts

### Do:
- **Do** keep one structural Sea Navy family and let Shore bands create separation.
- **Do** keep every corner on the 6 / 4 / 2 scale, with 50% only for true circles.
- **Do** size components for the longer Filipino string, then check English.
- **Do** give every figure a visible source and a date near it; the type system supports
  annotation, so use it.
- **Do** keep text at 4.5:1 and placeholder text at 4.5:1 — placeholders are text.
- **Do** reserve the Sea Deep water band, Sea Glass contour lines, Shore plaster wall, and Narra
  eave for the home hero, and keep Flag Yellow to small marks.

### Don't:
- **Don't** use Flag Yellow as a surface, a band, or body text; use Flag Ink when yellow must
  carry words.
- **Don't** add a colored side stripe (border-left/right above 1px) to a card, list item, or
  alert.
- **Don't** put a resting drop shadow on an interior card, and don't make a shadow neutral grey
  when it does appear — tint it with Sea Navy. The shipped hero wall and eave are the only
  resting-shadow exceptions.
- **Don't** introduce gradient text, glass panels, or blur as decoration; the home hero is a Sea
  Deep water band with contour lines and a Shore plaster wall, not a glassmorphic panel.
- **Don't** build a second typeface or use monospace as a "technical" costume — tabular figures
  handle numbers. Barlow and the bahay na bato direction belong to an unbuilt exploratory brief,
  not this system.
- **Don't** stack cards inside cards; a card in a Shore section is the deepest container.
- **Don't** add new uses of the legacy Marker Amber tokens or hardcode the old Bataan Deep
  palette; migrate remaining legacy surfaces instead.

## Known Drift & Exploratory Artifacts

- **Legacy palette hardcoding.** Base and page stylesheets (`public/assets/css/style.css`,
  `public/assets/css/transparency-v2.css`, and `public/assets/css/statistics.css`) still hardcode
  legacy `#0032a0` / `rgba(0, 50, 160, ...)` values, and the legacy Marker Amber tokens remain
  unoverridden. The Sea Navy token layer is the active brand, but it does not yet control every
  surface.
- **Off-scale inline radii.** A few components use inline radii outside the 6 / 4 / 2 scale:
  `12px` in `src/app/statistics/StatisticsCharts.tsx` and `50px` pills in
  `src/app/government/page.tsx`. Treat these as drift to remove, not part of the system.
- **Pre-rebrand sidecar.** `.impeccable/design.json` reflects the pre-rebrand Bataan Deep
  palette and may contradict this document.
- **Unbuilt exploratory concept.** `.impeccable/surfaces/src-app-page-tsx.md` is an exploratory,
  unbuilt homepage concept (bahay na bato / Barlow) and is **not** the active design system.
  The shipped system is this document, `public/assets/css/theme.local.css`, and
  `src/data/site.config.ts`.
