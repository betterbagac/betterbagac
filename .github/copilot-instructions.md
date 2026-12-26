# Agent instructions

Start here, then read the linked source documents before making changes:

1. [AGENTS.md](../AGENTS.md) — operating rules, government/civic research protocol, commands,
   and verification baseline.
2. [.agents/skills/astro-plaza-conventions/SKILL.md](../.agents/skills/astro-plaza-conventions/SKILL.md)
   — authoritative Astro 5 + Tailwind v4 + Plaza & Baldosa implementation conventions.
3. [PRODUCT.md](../PRODUCT.md) — product purpose, users, evidence, and principles.
4. [DESIGN.md](../DESIGN.md) — Plaza & Baldosa palette, typography, geometry, motifs, and
   component rules.
5. [ARCHITECTURE.md](../ARCHITECTURE.md) — verified static build, Content Collections, routing,
   islands, provenance, deployment, and tests.

Core reminders: this is an independent volunteer-run portal (not an official LGU site); keep
`src/core/` municipality-agnostic and put all Bagac identity/content in `src/site/`; source
code is MIT and civic content/data is CC0 1.0; never fabricate civic facts or Filipino
translations. Before finishing, run
`ASTRO_TELEMETRY_DISABLED=1 pnpm build && pnpm test && pnpm lint` (Biome must stay at 0 errors
and 0 warnings).
