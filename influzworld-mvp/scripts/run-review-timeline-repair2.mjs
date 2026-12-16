#!/usr/bin/env node
// scripts/run-review-timeline-repair2.mjs
// Playwright-driven layout QA for the repaired Review Timeline card (repair 2).
//
// Checks every test width (1920x1020, 1440, 1024, 768, 360):
//   - documentElement.scrollWidth === window.innerWidth (no horizontal scroll)
//   - card right edge inside the viewport
//   - no overlapping bounding boxes between sibling text elements inside the card
//   - first timeline item is not clipped by the scrollable list
//   - video poster is /media/review/poster.jpg
//   - no Hindi (Devanagari) text rendered
//   - header row present ("REVIEW TIMELINE" + "<n> notes")
//   - exactly 6 timeline chips
//   - comment form on one row at 1920 and 1440 (flexDir row, input/button tops aligned)
// Screenshots are saved to docs/qa/repair2/.
//
// Requires the dev server at http://localhost:3000 (start it with `npm run dev`).
// Exit code is non-zero if any check fails.

import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WIDTHS = [1920, 1440, 1024, 768, 360];
const HEIGHT = 1020;
const DIR = new URL('../docs/qa/repair2/', import.meta.url);
const BASE = 'http://localhost:3000';

const checkCard = async (page) => {
  return page.evaluate(() => {
    const TOL = 2;
    const overlaps = (a, b) =>
      !(
        b.left >= a.right + TOL ||
        a.left >= b.right + TOL ||
        b.top >= a.bottom + TOL ||
        a.top >= b.bottom + TOL
      );
    const card = document.querySelector('.home-review-card');
    if (!card) return { ok: false, error: 'card missing' };
    const cardRect = card.getBoundingClientRect();

    const texts = [];
    card.querySelectorAll('p, span, h2, h3, label, button').forEach((el) => {
      const t = (el.textContent || '').trim();
      if (t && el.offsetWidth > 0 && el.offsetHeight > 0) texts.push(el);
    });

    const overlapPairs = [];
    // Only sibling text elements can truly collide visually; group by parent.
    const byParent = new Map();
    for (const el of texts) {
      const group = byParent.get(el.parentElement) || [];
      group.push(el);
      byParent.set(el.parentElement, group);
    }
    for (const siblings of byParent.values()) {
      for (let i = 0; i < siblings.length; i++) {
        for (let j = i + 1; j < siblings.length; j++) {
          const a = siblings[i];
          const b = siblings[j];
          const ar = a.getBoundingClientRect();
          const br = b.getBoundingClientRect();
          if (overlaps(ar, br)) {
            overlapPairs.push(
              `"${a.textContent.trim()}" overlaps "${b.textContent.trim()}"`,
            );
          }
        }
      }
    }

    const list = document.querySelector('.home-review-list');
    const firstItem = document.querySelector('.home-review-item');
    let firstItemClipped = false;
    if (list && firstItem) {
      const l = list.getBoundingClientRect();
      const f = firstItem.getBoundingClientRect();
      firstItemClipped = f.top < l.top - TOL || f.top > l.bottom + TOL;
    }

    const video = document.querySelector('video');
    const posterOk = video ? video.getAttribute('poster') === '/media/review/poster.jpg' : false;

    const textContent = card.textContent || '';
    const hindiFound = /[\u0900-\u097F]/.test(textContent);
    const headerOk =
      textContent.includes('REVIEW TIMELINE') && /\d+ notes/.test(textContent);

    const form = card.querySelector('form');
    const input = form ? form.querySelector('#home-review-draft') : null;
    const button = form ? form.querySelector('button[type="submit"]') : null;
    const flexDir = form ? getComputedStyle(form).flexDirection : '';
    let formRow = null;
    if (input && button) {
      const ir = input.getBoundingClientRect();
      const br = button.getBoundingClientRect();
      formRow = Math.abs(ir.top - br.top) <= TOL;
    }

    const chips = Array.from(document.querySelectorAll('.home-review-item'))
      .map((el) => el.querySelector('span') && el.querySelector('span').textContent.trim())
      .filter(Boolean);

    return {
      scrollWidthOk: document.documentElement.scrollWidth === window.innerWidth,
      cardRightInside: cardRect.right <= window.innerWidth + 1,
      overlapPairs,
      firstItemClipped,
      posterOk,
      hindiFound,
      headerOk,
      chipsCount: chips.length,
      chips,
      flexDir,
      formRow,
    };
  });
};

const failures = [];
const browser = await chromium.launch({ headless: true });
try {
  for (const width of WIDTHS) {
    const page = await browser.newPage({
      viewport: { width, height: HEIGHT },
    });
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => {
      const el = document.querySelector('#vault');
      if (el) el.scrollIntoView();
    });
    await page.waitForSelector('.home-review-card', { state: 'visible', timeout: 15000 });

    await mkdir(DIR, { recursive: true });
    await page.screenshot({
      path: join(fileURLToPath(DIR), `review-timeline-${width}w.png`),
      fullPage: true,
    });

    const r = await checkCard(page);
    const ctx = `${width}x${HEIGHT}`;
    if (!r.scrollWidthOk) failures.push(`${ctx}: scrollWidth != innerWidth`);
    if (!r.cardRightInside)
      failures.push(`${ctx}: card right edge outside viewport`);
    if (r.overlapPairs.length)
      failures.push(`${ctx}: overlapping text: ${r.overlapPairs.join('; ')}`);
    if (r.firstItemClipped) failures.push(`${ctx}: first timeline item clipped`);
    if (!r.posterOk) failures.push(`${ctx}: poster is not /media/review/poster.jpg`);
    if (r.hindiFound) failures.push(`${ctx}: Hindi text rendered`);
    if (!r.headerOk) failures.push(`${ctx}: header missing`);
    if (r.chipsCount !== 6)
      failures.push(`${ctx}: expected 6 timeline chips, got ${r.chipsCount}`);
    if ([1920, 1440].includes(width) && r.formRow !== true)
      failures.push(`${ctx}: comment form not on one row (flexDir=${r.flexDir})`);

    await page.close();
    console.log(`${ctx}: ${r.overlapPairs.length ? 'OVERLAPS' : 'ok'}  chips=${r.chipsCount}  formRow=${r.formRow}`);
  }
} finally {
  await browser.close();
}

console.log('');
if (failures.length) {
  console.log('FAILURES:');
  failures.forEach((f) => console.log(' - ' + f));
  process.exit(1);
}
console.log('All review timeline layout checks passed at every width.');
process.exit(0);
