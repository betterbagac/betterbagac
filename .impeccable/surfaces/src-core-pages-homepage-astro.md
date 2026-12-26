---
version: 1
slug: "src-core-pages-homepage-astro"
primary_target: "src/core/pages/HomePage.astro"
related_targets:
  - "src/core/layouts/PageShell.astro"
  - "src/core/islands/SearchModal.tsx"
  - "src/core/islands/CivicFactPopover.tsx"
  - "src/site/motifs/SearchFrame.astro"
  - "src/site/motifs/MotifDivider.astro"
  - "src/site/motifs/OriginCard.astro"
---

# Surface: `/` and `/fil/` — BetterBagac Homepage

Scope: the bilingual Astro 5 static homepage (`src/core/pages/HomePage.astro`) and its shared
shell (`HotlineBar`, `Header` + `HeaderCornice`, bottom `WikiActionBar`, `Footer`, and shared
`CivicFactPopover`). Visitor mode: operate — a Bagac resident on a mid-range phone or desktop
arriving mid-errand who needs one door (a certificate, permit, tax bill, or public record) and
wants to verify where any figure came from.

## Direction contract

- **Material world:** Plaza & Baldosa (Lime Plaster `#F6F1E7`, Piedra Stone `#EAE0CE`, Warm Paper
  `#FCF9F2`, Narra `#2B1D14`, Stone Muted `#5E4B3C`, Stone Rule `#D6C6AC`, Baldosa Terracotta
  `#9A3D24`, Aged Brass `#B08D4F`).
- **Typography:** Newsreader Variable (`h1`–`h3`, `-0.01em`, `text-wrap: balance`), IBM Plex Sans
  (body/UI, `tabular-nums`), IBM Plex Mono (`>=12px` IDs, dates, provenance stamps).
- **Front door:** Compact `HotlineBar` + sticky `Header` + 4px `HeaderCornice`; inline typeable
  errand counter combobox inside the SVG Capiz lattice `SearchFrame` with compact category
  `<select>`, verified-first ranking, and 4 verified bilingual quick errands; aligned `Civic Ledger`
  leading with verified BLGF/DPWH records and concise `BLGF · 2026-11-09` pills opening a
  shadow-detached, scrollable `CivicFactPopover` (click / Enter / Space / hover only — never
  `focusin`).
- **Editorial flow & contributor bar:** Ten Doors service index (no arbitrary Roman numerals),
  flat editorial `Latest Updates` list, geometric Baldosa `MotifDivider`, `HistoryTimeline` paired
  with sticky `OriginCard`, Municipal Hall location with offline/blocked OSM fallback card, and
  Wikipedia-style `WikiActionBar` placed calmly at the bottom of `<main>` above the dark Narra
  footer.
