# Influzworld — Front Page Data Audit

Source of truth: `src/data/demo/*.json` (original JSON is **never** overwritten; derived files are written into `src/data/` by `scripts/seed-home-data.mjs`).

## Audited files (`src/data/demo/`)

| File | Records | Keys | Front-page relevance | Missing for a complete front page |
|------|---------|------|----------------------|-----------------------------------|
| `brands.json` | 12 | `id`, `userId`, `companyName`, `industry`, `city`, `companySize`, `monthlyBudgetBandInr`, `website`, `verified`, `description` | Brand cards / partner logos on the home page | No `logoUrl`; brand avatar mapping missing |
| `campaigns.json` | 15 | `id`, `brandId`, `title`, `niche`, `platforms`, `objective`, `deliverables`, `budgetInr`, `deadline`, `status`, `brief`, `followerRange`, `applicantsCount`, `createdAt` | Open-commissions band on home; `/campaigns` listing | Niche labels inconsistent (e.g. `"animation/UI-UX/graphic design (freelancer side)"`); no derived display fields (formatted ₹ budget, human-readable deadline) |
| `creators.json` | 24 | `id`, `userId`, `handle`, `niches`, `skills`, `city`, `state`, `languages`, `platforms[]`, `priceBandInr`, `ratingAvg`, `ratingCount`, `completedProjects`, `availability`, `bio`, `portfolio`, `verified`, `joinedAt` | Creator / talent cards on the home page | No top-level `name` (must be joined from `users.json`), no total follower count (sum across `platforms`), no `avatarUrl` |
| `editors.json` | 8 | `id`, `userId`, `name`, `turnaroundHours`, `software[]`, `rating` | Editor cards on the home page | Generic names (`Editor One` / `Editor Two`); missing `city`, `specialty`, `bio`, `pricePerReelInr`, `verified` |
| `reviews.json` | 11 | `id`, `assignmentId`, `comment`, `rating`, `timestamp` | Review timeline on the home page | No author names, no human-readable dates (e.g. `12 Nov 2026`) |
| `users.json` | ~200 | `id`, `email`, `passwordHash`, `role`, `displayName`, `avatarUrl`, `createdAt`, `lastLoginAt` | Identity layer; supplies creator/brand display names | Not consumed by front page directly |
| `assignments.json` | 30 | `id`, `campaignId`, `creatorId`, `editorId`, `status`, `budgetInr`, `assignedAt` | Assignment/payment flow | Not front page; `campaignId` values reference non-existent `cmp_*` ids (orphaned) |
| `payouts.json` | 10 | `id`, `assignmentId`, `creatorInr`, `editorInr`, `platformInr`, `status` | Escrow/payout detail | Not front page |
| `media_assets.json` | 30 | `id`, `assignmentId`, `url`, `type`, `durationSeconds` | Media playback | URLs point to `/placeholder/*`; not front page |
| `login_events.json` | 10 | `id`, `userId`, `email`, `role`, `timestamp` | Auth audit | Not front page |
| `brief-fallback.json` | 1 | `objective`, `deliverables`, `hooks`, `tone` | Fallback brief template | Not front page |

## Missing entirely

| Needed file | Status | Notes |
|-------------|--------|-------|
| `src/data/home.json` | **Missing** | Homepage copy: hero rotating words, nav/menu items, value props, how-it-works steps, audience panels, stats band, closing CTA, newsletter copy, footer columns. Only `src/data/homeContent.js` exists today. |
| `src/data/journal.json` | **Missing** | 6+ journal notes (dates like `12 Nov 2026`). Only 3 items exist inline in `homeContent.js`. |
| Typed data layer | **Missing** | `src/types/` Zod schemas and `src/lib/data.ts` loaders (`getHome`, `getCreators`, `getEditors`, `getBrands`, `getCampaigns`, `getJournal`, `getReviews`, `getStats`). |

## Derivation rules for `scripts/seed-home-data.mjs`

- Reuse existing records first (`creators`, `editors`, `brands`, `campaigns`, `reviews`).
- Join creator `userId` → `users.json` `displayName` for real Indian names.
- Derive total `followers` by summing `platforms[].followers`.
- Only invent where a field is missing or a file is absent, using Indian names, cities, ₹ values and niches (Beauty, Fitness, Tech, Fashion, Food, Travel).
- Minimum counts in derived files: 12 creators, 8 editors, 10 brands, 8 campaigns, 6 journal notes, 6 review-timeline items.
- Home page copy must include the facts: 48-hour managed edit, escrow-backed payouts, GST/TDS-compliant invoicing, vetted editors, micro-creators with 10K to 100K followers.
- Script is re-runnable and idempotent: same inputs always produce identical derived files.