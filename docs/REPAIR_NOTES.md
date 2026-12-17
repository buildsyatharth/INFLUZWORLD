# REPAIR_NOTES — Repair Pass 2

## Repair 1: Hero centering (headline/subcopy/Join button shifted ~9% right)

### Root cause
`.home-hero` is `display: flex` (row) with `justify-content: center; align-items: center`, and its static children form ONE centered line: `[eyebrow][content stack][pause button]`. The eyebrow ("WHERE CREATORS MEET CRAFT", ~300–400px wide) precedes the content stack in that centered line, so the entire stack rides right of viewport center by roughly `(eyebrow_width − pause_width) / 2`. Measured center offsets at 1920×1020: headline/subcopy/Join/Discover = **+142.5px** (target cx = 960, actual cx ≈ 1102.5). The wordmark (header grid, self-centered) and Scroll chip (`left: 50%` + `translateX(-50%)`) are independently centered at offset 0 — matching the symptom exactly. At 360 wide the header wordmark is also −52px off because `grid-cols-[1fr_auto_1fr]` collapses: the auto track sizes to the gap rather than the link width when the 1fr tracks squeeze the padding box.

### Fix
- Restructured `.home-hero` to `flex-direction: column` so the eyebrow, content stack, and pause button no longer share one horizontal centering line.
- `.home-hero-content` rebuilt as one centered column: `flex flex-col items-center text-center`, `mx-auto`, `width: 100%`, symmetric horizontal padding (`px-6 md:px-8` equivalent via `padding: var(--home-space-4) var(--home-space-6)`), containing in order: eyebrow, headline, subcopy (max-width ~620px, centered), JOIN INFLUZWORLD button, "Discover briefs", Scroll chip — all sharing the same center line.
- Scroll chip moved out of `position: absolute` into the centered column flow (same center line).
- Join button: `inline-flex items-center justify-center gap-2` with `text-indent: 0.22em` (equal to `letter-spacing`) so the visible label (not the trailing letter-spacing gap) is visually centered.
- New shared `JoinButton` component applied to hero, menu overlay, and closing CTA (HomeCTA).
- Header wordmark changed from `grid-cols-[1fr_auto_1fr]` to a flex layout with the wordmark absolutely centered (`left: 50%; transform: translateX(-50%)`), matching the scroll chip pattern — centered at all widths including 360.

### Verification
Playwright diagnostic (scripts/diagnose-hero-centering.mjs) logged at 1920/1440/1024/768/360: viewport width, scrollWidth, bounding-box center X of wordmark/headline/subcopy/Join/Scroll, plus every element with `getBoundingClientRect().right > window.innerWidth`. Before fix: scrollWidth == innerWidth everywhere (no overflow), but content-stack center offset was +142.5px at 1920 and wordmark −52px at 360. After fix: all center offsets within ±2px, scrollWidth == innerWidth, no horizontal scrollbar. Screenshots in docs/qa/repair1/.


Front page: `src/app/page.tsx` (Hero → Intro → Process → Talent → Journal → CTA → Footer).
Verified with `npm run build && npm run start` + Playwright at 1920x1020, 1440, 1024, 768 and 360 wide;
full-page screenshots in `docs/qa/repair2/`.

## Verification summary (all widths)

- `document.documentElement.scrollWidth === window.innerWidth` — no horizontal scroll at any width.
- No blank region taller than 200px outside intentional section padding: every adjacent section
  gap is 0px (subpixel ±1px at 1024/768); section padding is 64px mobile / 96px desktop only.
- No broken images: all 35 talent portraits load; hero/journal/commission images return 200.
- No console errors, no unhandled promise rejections.
- `npm run lint` — 0 errors; `tsc --noEmit` — clean; `npm run build` — clean.

## 1. Review Timeline card pushed off the right edge (horizontal overflow)

### Root cause
`HomeIntro` ("Discover more" section) used `grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr]` without
`min-width: 0` on either grid column, inside a doubly-constrained container
(`max-w-6xl mx-auto` plus inline `maxWidth: 1280px`). Grid columns default to `min-width: auto`,
so content (value-prop rows, rotated campaign cards) could stretch a column and push the
review-timeline column past the viewport edge; `.home-root { overflow-x: hidden }` then clipped
it, leaving only a sliver at the right edge.

### Fix
- Single centered container: `max-w-[1200px] mx-auto px-6 md:px-12` (max-width 1200px); removed the
  duplicate inline `maxWidth`/`margin` constraints.
- Grid: `grid-cols-1 gap-6 lg:grid-cols-[minmax(0,_1fr)_minmax(0,_1.1fr)] lg:gap-48 items-center`
  — i.e. `grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr)`, gap 48px, one column below 1024px.
- `min-w-0` on both columns so content cannot blow out the grid.
- Value-prop rows capped at `max-width: 520px` so they never stretch to fill their column.
- Timeline card keeps its own `max-width: 520px` (`HomeReviewTimeline` inline style).

### Result
Timeline card visible inside the viewport at all widths; scrollWidth == innerWidth everywhere
(even without relying on `overflow-x: hidden`, which was left untouched per instructions).

## 2. Talent card photos broken (alt text shows instead of the image)

### Root cause
The generated SVG portraits were missing from `public/media/talent/` (deleted from the working
tree; copies were stranded at `public/media/1261115181414-talent/talent/`). `HomeTalent`/`TalentQuickView`
referenced `/media/talent/${slug}.webp` first — no `.webp` files exist — so Next Image optimization
404'd for every portrait and the `onError` swap to `/media/talent/${slug}.svg` also 404'd (wrong
path at the time). Even when an SVG was reached, `next/image` optimizes images and cannot optimize
SVG without `unoptimized`.

### Fix
- Restored `public/media/talent/` from git: 40 SVG portraits + `manifest.json` (every creator and
  editor record has a matching slug — verified programmatically, 35/35).
- `HomeTalent` and `TalentQuickView` now reference `/media/talent/${slug}.svg` directly with the
  `unoptimized` prop on `next/image`; the missing `.webp` path was removed.
- Added a `brokenPortraits` state: if an image errors, the card renders a gradient-circle +
  initials fallback `<div>` (`home-talent-image-fallback`) instead of an ``, so a card never
  shows alt text or a broken-image icon.
- Card order unchanged and verified: image → role pill → name → city → niche/language tags → followers → language tags, all readable.

### Result
All 35 creator/editor cards show their portraits at every width; zero broken images and no

## 3. Blank gap above the talent section

### Root cause
About one screen (~990px at 1020px height, `background: #0B0B0C`) of empty black between the
campaign cards (HomeIntro) and the "Creators & editors" heading (HomeTalent) was the
`HomeProcess` ("How it works") reveal section stuck at `opacity: 0`. `HomeProcess` declared
`containerRef` but never attached it (`ref={containerRef}` was missing on the `<section>`), so
its IntersectionObserver observed nothing and the 1.5s forced-reveal safety timer was never armed.
`HomeCTA` and `HomeFooter` had the same latent defect (reveal guarded only by an observer, no
safety net).

### Fix
- Attached `ref={containerRef}` to the `how-it-works` section.
- Added the reveal safety-net pattern (already used by `HomeTalent` from Pass 1) to `HomeProcess`,
  `HomeCTA` and `HomeFooter`: IntersectionObserver with `rootMargin: '0px 0px -10% 0px'`,
  immediate reveal when already in viewport or under `prefers-reduced-motion`, and a 1.5s
  `setTimeout` that forces `visible` so content is never permanently hidden.

### Result
All sections reveal on load; section-to-section gaps are 0px at every test width (the black band
is gone); spacing between sections is exactly the theme's 64px mobile / 96px desktop padding.

## 4. Forest strip and missing journal section

### Root cause
The band below the talent carousel was `HomeDivider` — a full-width `post-production.webp`
image strip (the "dark/bright forest … broken parallax with two image halves" look). It is a
divider between Talent and Journal, not part of the journal section.
The journal section rendered from `homeContent.journal` (3 hardcoded items) rather than the
`getJournal()` data layer (6 notes from `src/data/journal.json`); during this pass an incomplete
data-source switch (`journal.items.map` on the array returned by `getJournal()` → `undefined.map`)
crashed hydration and left the page showing only the AuthProvider spinner.

### Fix
- Removed `HomeDivider` from `page.tsx` (the image band is gone; the line text went with it since
  the band is not part of the journal section).
- `HomeJournal` now uses `const journalItems = getJournal()` (6 notes) and maps `journalItems`
  directly; header copy (`title`/`accent`) still comes from `homeContent.journal`. Journal images
  (`/home/journal-1.webp`, `editor-timeline.webp`, `creator-set.webp`, `film-crew.webp`, …) all
  exist under `public/home/`; missing images fall back to `/home/placeholder.webp` via `onError`.

### Result
"From the journal" renders again with 6 cards from `getJournal()`, directly under Talent with
normal section spacing.

## 5. Hero: center the "Scroll" chip

### Root cause / fix
The chip is positioned `position: absolute; left: 50%; transform: translateX(-50%)` inside the
full-width `.home-hero` (`justify-content: center`), so it is horizontally centered relative to
the hero at every width. Measured center offset: `0px` at 1920, 1440, 1024, 768 and 360 wide —
no code change was required; the "Join Influzworld" button remains centered in
`.home-hero-actions` (`flex-column`, `align-items: center`).

## Review Timeline functional check (1920x1020)

- Poster (`/media/review/review-poster.png`) shows before play; video paused on load, `readyState: 4`.
- Play button wired (`togglePlay`); play/seek itself needs a decoded MP4 — headless Chromium here
  lacks the H.264 decoder (`DECODER_ERROR_NOT_SUPPORTED`, an environment limitation, not a code
  defect; `curl` returns 200 for the file). `seekTo` clamps to `[0, duration]` and both the
  scrubber `onChange` and timeline-item `onClick` call it with the item's `seekTime`.
- Six timeline items with MM:SS video timestamps (e.g. `00:12`), aligned with video seconds.
- Comment form is one tidy row on desktop (`grid-template-columns: auto 1fr auto`, gap 8px,
  `items-end`); `addComment` creates a timestamped item (`seekTime = video.currentTime`,
  `timestampSeconds = Math.floor(currentTime)`) and clears the draft. (DOM-level comment add was
  exercised where the input is enabled; here the input is disabled only because the env cannot
  decode the MP4, which sets `error = true`.)

404 console errors for talent media.

## Repair 3: Giant card in "Creators & Editors" carousel

### Root cause
The `.fw-ce-row` carousel container had no `max-width` and no `overflow-hidden` constraint, while each slide used `flex: none` with `width: 100%` and `aspect-ratio: 3 / 4`. Because the row stretched to fit the widest content and the container section (`fw-creators-editors`) was full-width (`width: 100%`), a single slide expanded to fill the entire viewport width (~1830px at 1920). The `aspect-ratio: 3 / 4` then made the card height roughly 1370px — taller than the viewport — creating the brown block effect. The adjacent card peeked at the right edge because the row's `overflow-x: auto` allowed horizontal scrolling beyond the single oversized slide. The toggle buttons (`padding: 6px 18px` at `font-size: 0.875rem`) rendered too small, and the eyebrow used the shared `clamp(0.875rem, ...)` which at narrow widths dropped below 12px. The heading used `clamp(2.5rem, 5vw, 4.5rem)` which overshot the target `clamp(2rem, 4vw, 3.25rem)`.

### Fix
- Wrapped the section content in `mx-auto max-w-[1200px] px-6` to bound the carousel viewport.
- Added `overflow: hidden` to `.fw-ce-row` so slides cannot overflow the container.
- Set slide `flex: 0 0` widths by breakpoint: `85%` (max-width 380px) on mobile (<640px), `calc((100% - 24px) / 2)` at 640px–1023px, `calc((100% - 48px) / 3)` at 1024px+. Gap remains 24px.
- Redesigned cards: `rounded-2xl border border-white/10 bg-[#141414] p-6`, `max-height: 460px`, no `aspect-ratio`, no full-bleed fill. Top: 120px portrait circle (gradient + initials) centered. Role pill below initials, never overlapping. Name in serif at 1.5rem. City, niche, follower count, language tags below. No `fw-talent-image`/`fw-talent-overlay` full-bleed absolute positioning.
- Toggle buttons: `min-height: 44px`, `min-width: 120px`, `font-size: clamp(0.875rem, 1.2vw, 0.9375rem)`, `font-weight: 500`. Active state: filled bronze (`#b08968`) with `#0b0b0b` text.
- Eyebrow: `clamp(0.75rem, 1.2vw, 0.875rem)` (12px minimum). Heading: `clamp(2rem, 4vw, 3.25rem)`.
- Arrows: ghost style (no border, `rounded-full`, 44x44, light hover background). Dots, swipe, keyboard navigation, and quick-view dialog unchanged and functional.

### Verification
- At 1920px and 1440px: three cards fully visible side by side, each between 300px and 420px wide.
- At 768px: two cards visible.
- At 390px: one card at ~85% width (max 380px).
- No element in the section is 1–3px wide and taller than 200px (no leftover line from prior repairs).
- Toggle buttons are at least 44px tall and 120px wide. Eyebrow is at least 12px. Heading matches `clamp(2rem, 4vw, 3.25rem)`.
