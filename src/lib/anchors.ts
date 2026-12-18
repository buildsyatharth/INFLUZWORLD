// src/lib/anchors.ts — Front page section anchor ids.
//
// #creators, #freelancers, #brands and #about are created in later prompts.
// This file keeps the header menu in sync with them so links never drift.
// #editors is kept for backwards compatibility with older links.

export const ANCHORS = {
  creators: '#creators',
  freelancers: '#freelancers',
  editors: '#editors',
  brands: '#brands',
  howItWorks: '#how-it-works',
  about: '#about',
} as const;

export type AnchorKey = keyof typeof ANCHORS;

// Menu labels come from home.json ("menu"); this maps them to front page anchors.
const ANCHOR_BY_LABEL: Record<string, AnchorKey> = {
  creators: 'creators',
  freelancers: 'freelancers',
  editors: 'editors',
  brands: 'brands',
  'how it works': 'howItWorks',
  about: 'about',
};

export function anchorForLabel(label: string): AnchorKey | undefined {
  return ANCHOR_BY_LABEL[label.toLowerCase().trim()];
}

/**
 * Smooth-scrolls to the element with the given id/hash. Returns false when no
 * element exists (section not built yet) — callers should treat that as "do
 * nothing, no broken state".
 */
export function scrollToAnchor(href: string): boolean {
  if (typeof window === 'undefined') return false;
  const id = href.startsWith('#') ? href.slice(1) : href;
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return true;
}
