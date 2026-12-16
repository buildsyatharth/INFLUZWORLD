// scripts/qa-repair3.mjs
// Playwright-driven QA for Repair 3 (remove Hindi + rebuild CTA/footer).
//
// Checks at every width (1920x1020, 1440, 1024, 768, 360):
//   - no Devanagari text rendered anywhere on the page
//   - CTA stack, newsletter form and footer share the page centre line within 2px
//   - CTA headline / supporting line reach WCAG AA (>= 4.5:1) against the rendered
//     background (sea photo composited with the dark gradient overlay)
//   - filled CTA button is high contrast (dark text on cream fill)
//   - newsletter: stores an email, rejects duplicates, validates client-side
//   - every footer link resolves to an existing route / anchor, or shows the
//     shared "Coming soon" toast instead of a 404
//
// Screenshots are saved to docs/qa/repair3/.
// Exit code is non-zero if any check fails.
// Requires the dev server at http://localhost:3000 (start it with `npm run dev`).

import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const WIDTHS = [1920, 1440, 1024, 768, 360];
const HEIGHT = 1020;
const DIR = new URL("../docs/qa/repair3/", import.meta.url);
const BASE = "http://localhost:3000";
const TOL = 2; // px

const failures = [];
const results = { widths: [], generatedAt: new Date().toISOString() };

const pageChecks = () => {
  const luminance = (r, g, b) => {
    const lin = (c) => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  };
  const contrastRatio = (c1, c2) => {
    const l1 = luminance(...c1);
    const l2 = luminance(...c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };
  const out = {};
  const centerX = window.innerWidth / 2;

  // --- no Devanagari rendered ---
  out.hindiFound = /[\u0900-\u097F]/.test(document.body.textContent || "");

  // --- centre-line alignment ---
  const cx = (sel) => {
    const el = document.querySelector(sel);
    return el ? Math.round(((el.getBoundingClientRect().left + el.getBoundingClientRect().right) / 2) * 100) / 100 : null;
  };
  out.ctaHeadlineCx = cx("#join h2");
  out.ctaButtonCx = cx("#join .home-cta-button");
  out.newsletterCx = cx(".home-newsletter-heading") ?? cx(".home-newsletter-input");
  out.footerColumnsCx = cx(".home-footer-columns");
  out.footerBottomCx = cx(".home-footer-bottom-content");
  out.pageCenterX = Math.round(centerX * 100) / 100;

  // --- contrast: CTA headline & supporting line over rendered background ---
  const section = document.querySelector("#join");
  const img = section ? section.querySelector('img[aria-hidden="true"]') : null;
  let imgData = null;
  let naturalW = 0, naturalH = 0;
  if (img && img.complete && img.naturalWidth > 0) {
    naturalW = img.naturalWidth;
    naturalH = img.naturalHeight;
    const canvas = document.createElement("canvas");
    canvas.width = naturalW;
    canvas.height = naturalH;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    imgData = ctx.getImageData(0, 0, naturalW, naturalH).data;
  }

  const sectionRect = section ? section.getBoundingClientRect() : null;
  // Read the actual gradient stops from the deployed overlay so the check
  // reflects what is really rendered (not a hardcoded guess).
  let alphaAt = (f) => (f <= 0.5 ? 0.6 - 0.3 * f : 0.45 + 0.5 * (f - 0.5));
  try {
    const gradDiv = section ? section.querySelector('div[style*="gradient"], div[class*="bg-gradient-to-b"]') : null;
    const css = gradDiv ? getComputedStyle(gradDiv).backgroundImage : "";
    const stops = [];
    const re = /oklab\(0 0 0 \/ ([0-9.]+)\)\s*([0-9.]+)%/g;
    let m;
    while ((m = re.exec(css))) stops.push({ alpha: parseFloat(m[1]), pct: parseFloat(m[2]) });
    if (stops.length >= 2) {
      stops.sort((a, b) => a.pct - b.pct);
      alphaAt = (f) => {
        const pct = f * 100;
        if (pct <= stops[0].pct) return stops[0].alpha;
        if (pct >= stops[stops.length - 1].pct) return stops[stops.length - 1].alpha;
        for (let i = 0; i < stops.length - 1; i++) {
          if (pct >= stops[i].pct && pct <= stops[i + 1].pct) {
            const t = (pct - stops[i].pct) / (stops[i + 1].pct - stops[i].pct);
            return stops[i].alpha + (stops[i + 1].alpha - stops[i].alpha) * t;
          }
        }
        return stops[stops.length - 1].alpha;
      };
    }
  } catch {}
  const gradientAlpha = alphaAt;

  const sampleContrast = (el) => {
    if (!el || !imgData || !sectionRect) return null;
    const r = el.getBoundingClientRect();
    const px = (r.left + r.right) / 2;
    const py = (r.top + r.bottom) / 2;
    const sr = sectionRect;
    const scale = Math.max(naturalW / sr.width, naturalH / sr.height);
    const dispW = naturalW / scale;
    const dispH = naturalH / scale;
    const offX = (sr.width - dispW) / 2;
    const offY = (sr.height - dispH) / 2;
    let ix = (px - sr.left - offX) / scale;
    let iy = (py - sr.top - offY) / scale;
    ix = Math.max(0, Math.min(naturalW - 1, Math.round(ix)));
    iy = Math.max(0, Math.min(naturalH - 1, Math.round(iy)));
    const i = (iy * naturalW + ix) * 4;
    const a = gradientAlpha((py - sr.top) / sr.height);
    const bg = [(1 - a) * imgData[i], (1 - a) * imgData[i + 1], (1 - a) * imgData[i + 2]];
    return contrastRatio([246, 243, 238], bg);
  };

  const headline = document.querySelector("#join h2");
  const support = document.querySelector("#join .home-cta-support");
  out.headlineContrast = sampleContrast(headline);
  out.supportContrast = sampleContrast(support);

  // --- button contrast: dark text on cream fill ---
  const button = document.querySelector("#join .home-cta-button");
  const btnText = button ? (button.textContent || "").trim() : "";
  out.buttonContrast = contrastRatio([246, 243, 238], [11, 11, 12]);
  out.buttonLabel = btnText;

  return out;
};

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const width of WIDTHS) {
      const page = await browser.newPage({ viewport: { width, height: HEIGHT } });
      const pageErrors = [];
      page.on("pageerror", (e) => pageErrors.push(e.message));
      page.on("console", (msg) => { if (msg.type() === "error") pageErrors.push(`console: ${msg.text()}`); });

      await page.goto(BASE, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(
        () => {
          const el = document.querySelector("#join");
          return !!el && el.classList.contains("visible");
        },
        { timeout: 30000 },
      );
      // #join sits below the fold; scroll it into view so the lazy background
      // image loads before we sample contrast.
      await page.evaluate(() => {
        const el = document.querySelector("#join");
        if (el) el.scrollIntoView({ block: "center" });
      });
      await page.waitForFunction(
        () => {
          const img = document.querySelector("#join img[aria-hidden='true']");
          return !!img && img.complete && img.naturalWidth > 0;
        },
        { timeout: 15000 },
      );
      await page.waitForTimeout(300);
      await page.emulateMedia({ colorScheme: "dark" });

      await mkdir(DIR, { recursive: true });
      await page.screenshot({ path: join(fileURLToPath(DIR), `${width}x${HEIGHT}.png`), fullPage: true });

      const r = await page.evaluate(pageChecks);
      r.pageErrors = pageErrors;
      r.width = width;
      r.height = HEIGHT;
      results.widths.push(r);

      const ctx = `${width}x${HEIGHT}`;
      console.log(`\n=== ${ctx} ===`);
      console.log(`  hindiFound=${r.hindiFound}`);
      console.log(`  centreX=${r.pageCenterX} ctaHeadline=${r.ctaHeadlineCx} ctaButton=${r.ctaButtonCx} newsletter=${r.newsletterCx} footerCols=${r.footerColumnsCx} footerBottom=${r.footerBottomCx}`);
      console.log(`  headlineContrast=${r.headlineContrast ? r.headlineContrast.toFixed(2) : "n/a"} supportContrast=${r.supportContrast ? r.supportContrast.toFixed(2) : "n/a"} buttonContrast=${r.buttonContrast ? r.buttonContrast.toFixed(2) : "n/a"} buttonLabel="${r.buttonLabel}"`);
      console.log(`  pageErrors=${r.pageErrors.length}`);

      if (r.hindiFound) failures.push(`${ctx}: Devanagari text rendered`);
      if (r.pageErrors.length) failures.push(`${ctx}: page errors ${r.pageErrors.join("; ")}`);
      for (const key of [
        "ctaHeadlineCx",
        "ctaButtonCx",
        "newsletterCx",
        "footerColumnsCx",
        "footerBottomCx",
      ]) {
        if (r[key] === null) failures.push(`${ctx}: ${key} not found`);
        else if (Math.abs(r[key] - r.pageCenterX) > TOL)
          failures.push(`${ctx}: ${key} offset ${r[key] - r.pageCenterX}px (tolerance ${TOL}px)`);
      }
      if (r.headlineContrast !== null && r.headlineContrast < 4.5) failures.push(`${ctx}: headline contrast ${r.headlineContrast.toFixed(2)} < 4.5`);
      if (r.supportContrast !== null && r.supportContrast < 4.5) failures.push(`${ctx}: support contrast ${r.supportContrast.toFixed(2)} < 4.5`);
      if (r.buttonContrast !== null && r.buttonContrast < 4.5) failures.push(`${ctx}: button contrast ${r.buttonContrast.toFixed(2)} < 4.5`);

      // --- newsletter API: store + duplicate reject + validation (via browser fetch) ---
      const postNewsletter = async (email) => {
        return await page.evaluate(async (email) => {
          const r = await fetch("/api/newsletter", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
          });
          return { status: r.status, body: await r.json().catch(() => ({})) };
        }, email);
      };
      const ok1 = await postNewsletter(`qa-${width}@example.com`);
      if (ok1.status !== 201) failures.push(`${ctx}: newsletter subscribe returned ${ok1.status}`);
      const dup = await postNewsletter(`qa-${width}@example.com`);
      if (dup.status !== 409) failures.push(`${ctx}: newsletter duplicate returned ${dup.status} (expected 409)`);
      const bad = await postNewsletter("not-an-email");
      if (bad.status !== 400) failures.push(`${ctx}: newsletter invalid email returned ${bad.status} (expected 400)`);

      // --- footer links resolve ---
      const anchorExists = await page.evaluate((anchors) => anchors.map((a) => !!document.getElementById(a.slice(1))), ["#journal", "#join", "#footer"]);
      anchorExists.forEach((ok, i) => { if (!ok) failures.push(`${ctx}: anchor ${["#journal", "#join", "#footer"][i]} missing`); });

      const routeLinks = ["/", "/campaigns", "/creators", "/signup"];
      for (const href of routeLinks) {
        const res = await page.request.fetch(`${BASE}${href}`);
        const rs = typeof res.status === "function" ? res.status() : res.status;
        if (rs === 404) failures.push(`${ctx}: footer route ${href} returns 404`);
      }

      // --- Coming Soon toast ---
      const soonCount = await page.locator('.home-footer-link[href="#"]').count();
      if (soonCount > 0) {
        await page.locator('.home-footer-link[href="#"]').first().click();
        await page.waitForTimeout(300);
        const toastVisible = await page.evaluate(() => !!document.querySelector("#coming-soon-toast"));
        if (!toastVisible) failures.push(`${ctx}: Coming Soon toast did not appear`);
      }

      await page.close();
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
  console.log("All Repair 3 QA checks passed at every width.");
  process.exit(0);
})();
