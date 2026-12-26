import type { Lang } from "@core/i18n/chrome";
import type { ComponentType } from "react";

/**
 * Props passed by `src/core/layouts/PageShell.astro` to optional
 * municipality-specific React islands.
 */
export interface IslandSlotProps {
  lang: Lang;
}

/** A React island component that can be mounted inside a named shell slot. */
export type IslandSlotComponent = ComponentType<IslandSlotProps>;

/**
 * Optional homepage hero counter island.
 *
 * Defaults to `null` for this municipality pack, so `PageShell.astro` only
 * renders an explicit `hero` Astro slot when a page provides one. A different
 * municipality pack can replace this export with a React component; PageShell
 * then mounts it with `client:load` automatically.
 *
 * Pages can also plug in an island without editing `src/core/` by passing it
 * to the named `hero` slot:
 *
 * ```astro
 * <PageShell ...>
 *   <SearchModal slot="hero" client:load lang={lang} />
 *   ...
 * </PageShell>
 * ```
 */
export const HeroCounterSlot: IslandSlotComponent | null = null;

/**
 * Optional page sidebar island.
 *
 * Defaults to `null` for this municipality pack. Another pack can export a
 * React component here; PageShell renders it beside the main page content in
 * a responsive sidebar with `client:visible`. A page can also fill the named
 * `sidebar` Astro slot directly with its own hydrated island.
 */
export const SidebarSlot: IslandSlotComponent | null = null;

/** Registry of all optional municipality island slots. */
export interface IslandSlotRegistry {
  HeroCounterSlot: IslandSlotComponent | null;
  SidebarSlot: IslandSlotComponent | null;
}

export const islandSlots: IslandSlotRegistry = {
  HeroCounterSlot,
  SidebarSlot,
};
