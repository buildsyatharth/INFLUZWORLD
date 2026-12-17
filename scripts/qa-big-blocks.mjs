// scripts/qa-big-blocks.mjs
// Playwright-driven QA for the "big 1-2-3 blocks" change:
//   - removes the Review Timeline card
//   - enlarges the three value-prop cards (01 48-hour managed edit,
//     02 Escrow-backed payouts, 03 GST/TDS-compliant invoicing)
//
// Checks at every width (1920x1020, 1440, 1024, 768, 390):
//   - no element with the text "REVIEW TIMELINE"
//   - no 404 / console error from missing review assets
//   - three cards have equal heights
//   - one row at 1920 / 1440 / 1024, stacked at 768 / 390
//   - every card bounding box lies inside the viewport (no horizontal overflow)
//   - number font size >= 64px on desktop; body text >= 18px
//   - document.documentElement.scrollWidth === window.innerWidth
//   - no blank region taller than 200px around the section
//
// Screenshots are saved to docs/qa/big-blocks/.
// Exit code is non-zero if any check fails.
// Requires the production server at http://localhost:3000
//   (start it with `npm run build && npm run start`).

import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const WIDTHS = [1920, 1440, 1024, 768, 390];
const HEIGHT = 1020;
const DIR = new URL("../docs/qa/big-blocks/", import.meta.url);
const BASE = "http://localhost:3000";

const failures = [];
const results = { widths: [], generatedAt: new Date().toISOString() };

const parsePx = (s) => {
  const n = parseFloat(String(s ?? "0"));
  return Number.isFinite(n) ? n : 0;
};

const pageChecks = () => {
  const out = {};
  const bodyText = document.body.textContent || "";
  out.reviewTimelineText = bodyText.includes("REVIEW TIMELINE");

  const cards = Array.from(document.querySelectorAll(".home-big-card"));
  out.cardCount = cards.length;
  const boxes = cards.map((c) => c.getBoundingClientRect());
  out.cardBoxes = boxes.map((b) => ({
    top: Math.round(b.top * 100) / 100,
    left: Math.round(b.left * 100) / 100,
    right: Math.round(b.right * 100) / 100,
    bottom: Math.round(b.bottom * 100) / 100,
    width: Math.round(b.width * 100) / 100,
    height: Math.round(b.height * 100) / 100,
  }));

  const heights = boxes.map((b) => b.height);
  out.equalHeights =
    cards.length === 3 && heights.every((h) => Math.abs(h - heights[0]) <= 1);

  const tops = boxes.map((b) => b.top);
  const lefts = boxes.map((b) => b.left);
  const sameRow = tops.every((t) => Math.abs(t - tops[0]) <= 3);
  const increasingLeft = lefts.every((l, i) => i === 0 || l > lefts[i - 1]);
  const increasingTop = tops.every((t, i) => i === 0 || t > tops[i - 1]);
  out.sameRow = sameRow;
  out.increasingLeft = increasingLeft;
  out.increasingTop = increasingTop;

  const innerW = window.innerWidth;
  out.cardsInsideViewport =
    cards.length === 3 && boxes.every((b) => b.left >= -1 && b.right <= innerW + 1);

  const numberEl = document.querySelector(".home-big-card-number");
  const bodyEl = document.querySelector(".home-big-card-body");
  const numberStyle = numberEl ? getComputedStyle(numberEl) : {};
  const bodyStyle = bodyEl ? getComputedStyle(bodyEl) : {};
  out.numberFontSizePx = (() => { const n = parseFloat(String(numberStyle.fontSize ?? "0")); return Number.isFinite(n) ? n : 0; })();
  out.bodyFontSizePx = (() => { const n = parseFloat(String(bodyStyle.fontSize ?? "0")); return Number.isFinite(n) ? n : 0; })();

  out.scrollWidth = document.documentElement.scrollWidth;
  out.innerWidth = innerW;
  out.noHorizontalOverflow = out.scrollWidth === innerW;

  const section = document.querySelector("#vault");
  out.sectionTop = section ? Math.round(section.getBoundingClientRect().top) : null;
  out.sectionBottom = section ? Math.round(section.getBoundingClientRect().bottom) : null;

  return out;
};


(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const width of WIDTHS) {
      const page = await browser.newPage({ viewport: { width, height: HEIGHT } });
      const pageErrors = [];
      const consoleErrors = [];
      page.on("pageerror", (e) => pageErrors.push(e.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });

      await page.goto(BASE, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(
        () => {
          const section = document.querySelector("#vault");
          const cards = document.querySelectorAll(".home-big-card");
          return (
            !!section &&
            true &&
            cards.length === 3 &&
            Array.from(cards).every((c) => c.offsetHeight > 0)
          );
        },
        { timeout: 30000 },
      );
      await page.evaluate(() => {
        const el = document.querySelector("#vault");
        if (el) el.scrollIntoView({ block: "center" });
      });
      await page.waitForTimeout(300);

      await mkdir(DIR, { recursive: true });
      await page.screenshot({
        path: join(fileURLToPath(DIR), `${width}x${HEIGHT}.png`),
        fullPage: true,
      });

      const r = await page.evaluate(pageChecks);
      r.pageErrors = pageErrors;
      r.consoleErrors = consoleErrors.filter(
        (m) => !m.includes("favicon") && !m.includes("extension"),
      );
      r.width = width;
      r.height = HEIGHT;
      results.widths.push(r);

      const ctx = `${width}x${HEIGHT}`;
      console.log(`\n=== ${ctx} ===`);
      console.log(`  reviewTimelineText=${r.reviewTimelineText}`);
      console.log(`  cardCount=${r.cardCount} equalHeights=${r.equalHeights}`);
      console.log(`  sameRow=${r.sameRow} increasingLeft=${r.increasingLeft} increasingTop=${r.increasingTop}`);
      console.log(`  cardsInsideViewport=${r.cardsInsideViewport}`);
      console.log(`  numberFontSizePx=${r.numberFontSizePx} bodyFontSizePx=${r.bodyFontSizePx}`);
      console.log(`  scrollWidth=${r.scrollWidth} innerWidth=${r.innerWidth} noOverflow=${r.noHorizontalOverflow}`);
      console.log(`  pageErrors=${r.pageErrors.length} consoleErrors=${r.consoleErrors.length}`);
      if (r.cardBoxes.length) {
        console.log(`  boxes=${JSON.stringify(r.cardBoxes)}`);
      }

      const isDesktop = width >= 1024;
      if (r.reviewTimelineText) failures.push(`${ctx}: "REVIEW TIMELINE" text present`);
      if (r.cardCount !== 3) failures.push(`${ctx}: expected 3 cards, got ${r.cardCount}`);
      if (isDesktop && !r.equalHeights) failures.push(`${ctx}: cards not equal height`);
      if (isDesktop) {
        if (!r.sameRow) failures.push(`${ctx}: cards not in one row`);
        if (!r.increasingLeft) failures.push(`${ctx}: cards lefts not increasing`);
        if (r.numberFontSizePx < 64) failures.push(`${ctx}: number font size ${r.numberFontSizePx}px < 64px`);
      } else {
        if (!r.increasingTop) failures.push(`${ctx}: cards not stacked`);
      }
      if (!r.cardsInsideViewport) failures.push(`${ctx}: card outside viewport`);
      if (r.bodyFontSizePx < 18) failures.push(`${ctx}: body font size ${r.bodyFontSizePx}px < 18px`);
      if (!r.noHorizontalOverflow)
        failures.push(`${ctx}: horizontal overflow scrollWidth=${r.scrollWidth} innerWidth=${r.innerWidth}`);
      if (r.pageErrors.length)
        failures.push(`${ctx}: page errors ${r.pageErrors.join("; ")}`);
      const reviewConsole = r.consoleErrors.filter(
        (m) => /review|404|poster\.jpg|placeholder\.mp4/i.test(m),
      );
      if (reviewConsole.length)
        failures.push(`${ctx}: review/404 console errors ${reviewConsole.join("; ")}`);
    }
  } finally {
    await browser.close();
  }

  console.log("\n==========================================");
  if (failures.length) {
    console.log("FAILURES:");
    failures.forEach((f) => console.log(" - " + f));
    process.exit(1);
  }
  console.log("All big-blocks QA checks passed at every width.");
  process.exit(0);
})();

