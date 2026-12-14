# /src/components/ui

Shared, unbranded UI primitives for the front page (route `/`). Components here
contain no business logic and no hardcoded copy; all text comes from the typed
loaders in `src/lib/data.ts` (seeded from `src/data/demo/` via
`scripts/seed-home-data.mjs`).

Keep components accessible: keyboard navigable, visible focus states, and
`prefers-reduced-motion` support.