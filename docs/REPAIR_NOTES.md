# Header rebuild

## Root cause (Step 1)

The page `/` renders `FrontpageHeader` from `src/components/frontpage/Header.tsx`, imported in `src/app/page.tsx`.

Two compounding CSS rules in `src/components/home/theme.css` prevent the header from being full width:

1. `.home-root .fw-header` — `max-width: 1400px; margin: 0 auto; width: 100%` — constrains the `<header>` element itself to 1400px and centres it in the viewport.
2. `.fw-header-inner` (Tailwind `mx-auto w-full max-w-[1400px]`) — constrains the inner grid to the same 1400px box.

Because `margin: 0 auto` is combined with `position: fixed; inset-inline: 0`, the header bar is not truly full width. The wordmark sits in the center cell of a `1fr auto 1fr` grid inside a 1400px-wide centered container, so on a 1917px screen the wordmark appears around x=535 instead of the page centre (~958px). The menu button is at the left edge of the 1400px box (~x=183) and the right icons are at ~x=750-885, all squeezed into the left ~1000px of the screen.

Duplicate/dead header files that were also removed:
- `src/components/header/Header.tsx` — unused duplicate header
- `src/components/home/HomeHeader.jsx` — unused duplicate header
- `src/components/header/useHeaderScroll.ts` — scroll hook belonging to the old header

## Fix

Deleted `src/components/frontpage/Header.tsx` and all `fw-header` CSS from `theme.css`. Rebuilt the header from scratch at `src/components/home/SiteHeader.tsx` + `src/components/home/site-header.css` with a full-width fixed header (`left: 0; right: 0; width: 100%`) whose inner container is `max-width: 1600px; margin: 0 auto` with two `flex: 1 1 0` side cells flanking a centered wordmark, guaranteeing the wordmark is mathematically centred on the page at all viewport widths.

The menu overlay (`src/components/header/MenuOverlay.tsx`), search overlay (`src/components/header/SearchOverlay.tsx`) and plus popover (`src/components/header/QuickActionsPopover.tsx`) are preserved and reconnected to the new header.