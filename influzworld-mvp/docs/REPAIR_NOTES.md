# REPAIR_NOTES — Talent Section Root Cause Analysis

## Symptom
About three viewport heights of blank black appeared between the review card (HomeIntro / HomeReviewTimeline) and the journal section. The talent carousel was not visible.

## Diagnosis

| Check | Result |
|-------|--------|
| **Section renders in DOM** | Yes — `<section id="creators" class="home-section home-fade-section relative">` is present in the DOM. |
| **Data loads** | Yes — `getCreators()` / `getEditors()` return records from derived JSON (27 creators, 8 editors after seeding). |
| **Images fail** | Some talent portrait images fall back to SVG (handled by `onError`), but this does not cause blank black — the card surface still renders. |
| **Reveal animation keeps opacity 0** | **ROOT CAUSE.** The section uses `.home-fade-section` which sets `opacity: 0; transform: translateY(24px)`. Unlike HomeCTA, HomeJournal, HomeProcess, etc., **HomeTalent.tsx had no IntersectionObserver and no code to add the `.visible` class**. The section therefore stayed at `opacity: 0` indefinitely, appearing as blank black space (its background color `#0B0B0C` showing through) with no visible carousel content. |
| **Dynamic import not resolving** | No dynamic imports are used in HomeTalent.tsx; all imports are static. Not a factor. |

## Fix Applied

1. Added `useState(false)` for `visible` in HomeTalent.tsx.
2. Added an IntersectionObserver effect with `rootMargin: '0px 0px -10% 0px'` and `threshold: 0.01` so the section reveals before it fully enters the viewport.
3. Immediate reveal if the element is already above the viewport on mount (checked via `getBoundingClientRect()`).
4. 1.5s `setTimeout` safety net that forces `setVisible(true)` so content is never permanently hidden if JS/Observer fails.
5. Conditionally applies the `visible` class to the section: `className={\`home-section home-fade-section relative \${visible ? 'visible' : ''}\`}`.
6. Section padding already conforms to spec via `.home-section` in theme.css: 64px mobile, 96px desktop.

## Other Defects Fixed (this PR)

1. **Hero Scroll/Discover overlap** — Wrapped Join + Discover in `.home-hero-actions` (flex-column, 24px gap); added `padding-bottom` to hero content for scroll-cue clearance; verified at 360/768/1280/1920px.
2. **Review video black box** — Poster (`/media/review/review-poster.png`) shows before play; video loops; duration capped at 30s so scrubber/badge (`00:00`–`30:00`) are meaningful.
3. **Review timeline** — Exactly 6 items in scrollable container (`max-height: 340px`); timestamps (`00:12`, `01:05`) instead of calendar dates; `timestampSeconds` added to `reviews.json` via `scripts/seed-home-data.mjs`; clicking seeks the video; title / Hindi subtitle / author-role on separate lines; timestamp + status chip separated.
4. **Comment form** — One row on desktop (`grid-cols-[auto_1fr_auto]`), stacked on mobile; label above input; button text "Add comment · टिप्पणी जोड़ें"; duplicated helper text removed; new comment appends with current video timestamp.
5. **Campaign cards** — Redesigned from overlapping 2-card pair to non-overlapping 3-card fan; each card has its own padded surface; brand / niche / city / budget on separate lines; hover fans out; uses real fields from `getCampaigns()`.
6. **Talent section** — See root cause above.
7. **Divider band** — Changed from `clamp(320px, 50vh, 560px)` to fixed `240px` height for consistent full-bleed band.