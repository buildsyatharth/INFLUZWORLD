import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const ROOT = 'c:/Users/DELL/OneDrive/Desktop/projects/influzworld-mvp';
const OUT = `${ROOT}/docs/qa/repair1`;
const BASE = 'http://localhost:3000';
const WIDTHS = [1920, 1440, 1024, 768, 360];
const HEIGHT = 1020;

mkdirSync(OUT, { recursive: true });

const pageMeasure = () => {
  const rectOf = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, cx: (r.left + r.right) / 2 };
  };

  const wordmark = Array.from(document.querySelectorAll('header span, header a')).find(
    (el) => (el.textContent || '').trim() === 'INFLUZWORLD'
  );

  const hero = document.querySelector('.home-hero');
  const content = document.querySelector('.home-hero-content');
  const headline = document.querySelector('#hero-heading');
  const subcopy = document.querySelector('.home-hero .home-body');
  const join = document.querySelector('.home-hero-join');
  const discover = document.querySelector('.home-hero-discover');
  const scroll = document.querySelector('.home-hero-scroll');

  const computed = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const cs = getComputedStyle(el);
    return {
      sel,
      marginLeft: cs.marginLeft,
      paddingLeft: cs.paddingLeft,
      transform: cs.transform,
      justifyContent: cs.justifyContent,
      alignItems: cs.alignItems,
      textAlign: cs.textAlign,
      maxWidth: cs.maxWidth,
      width: cs.width,
      display: cs.display,
    };
  };

  const overflowing = [];
  const innerW = window.innerWidth;
  for (const el of document.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (r.r > innerW + 1) {
      let anc = el.closest('section, header, .home-hero, .home-root');
      overflowing.push({
        tag: el.tagName,
        id: el.id || '',
        class: el.className || '',
        rect: rectOf(el),
        overflowPx: Math.round((r.r - innerW) * 100) / 100,
        ancestor: anc ? `${anc.tagName}${anc.id ? '#' + anc.id : ''}` : '',
      });
      if (overflowing.length >= 60) break;
    }
  }

  return {
    innerWidth: innerW,
    scrollWidth: document.documentElement.scrollWidth,
    bodyClientWidth: document.body.clientWidth,
    rootOverflowX: getComputedStyle(document.documentElement).overflowX + ' / ' + getComputedStyle(document.body).overflowX,
    heroRect: rectOf(hero),
    contentRect: rectOf(content),
    wordmark: rectOf(wordmark),
    headline: rectOf(headline),
    subcopy: rectOf(subcopy),
    join: rectOf(join),
    discover: rectOf(discover),
    scroll: rectOf(scroll),
    computed: [computed('.home-hero'), computed('.home-hero-content'), computed('.home-hero-headline'), computed('.home-hero-join'), computed('.home-hero-scroll')].filter(Boolean),
    overflowing,
  };
};

const centerOffset = (innerW, rect) => (rect ? Math.round((rect.cx - innerW / 2) * 100) / 100 : null);

(async () => {
  const browser = await chromium.launch();
  const results = { widths: [], generatedAt: new Date().toISOString() };

  for (const w of WIDTHS) {
    const page = await browser.newPage({ viewport: { width: w, height: HEIGHT } });
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.home-hero-join', { state: 'visible', timeout: 60000 });
    await page.waitForFunction(() => {
      const c = document.querySelector('.home-hero-content');
      return !!c && getComputedStyle(c).opacity === '1';
    }, { timeout: 30000 });
    await page.waitForTimeout(800);
    await page.emulateMedia({ colorScheme: 'dark' });

    const data = await page.evaluate(pageMeasure);
    const row = { width: w, height: HEIGHT, ...data };
    row.centerOffset = {
      wordmark: centerOffset(data.innerWidth, data.wordmark),
      headline: centerOffset(data.innerWidth, data.headline),
      subcopy: centerOffset(data.innerWidth, data.subcopy),
      join: centerOffset(data.innerWidth, data.join),
      discover: centerOffset(data.innerWidth, data.discover),
      scroll: centerOffset(data.innerWidth, data.scroll),
    };
    results.widths.push(row);

    console.log(`\n=== ${w}x${HEIGHT} ===`);
    console.log(`innerWidth=${data.innerWidth} scrollWidth=${data.scrollWidth} bodyClientWidth=${data.bodyClientWidth} rootOverflowX=${data.rootOverflowX}`);
    console.log(`centerOffset(wordmark=${row.centerOffset.wordmark}, headline=${row.centerOffset.headline}, subcopy=${row.centerOffset.subcopy}, join=${row.centerOffset.join}, discover=${row.centerOffset.discover}, scroll=${row.centerOffset.scroll})`);
    console.log(`heroRect=${JSON.stringify(data.heroRect)} contentRect=${JSON.stringify(data.contentRect)}`);
    console.log(`overflowing=${data.overflowing.length} elements`);
    for (const o of data.overflowing.slice(0, 20)) {
      console.log(`  >${o.overflowPx}px ${o.tag}#${o.id}.${o.class} right=${o.rect.r} anc=${o.ancestor}`);
    }

    await page.screenshot({ fullPage: true, path: `${OUT}/${w}x${HEIGHT}-after.png` });
    await page.close();
  }

  await browser.close();
  writeFileSync(`${OUT}/diagnosis.json`, JSON.stringify(results, null, 2));
  writeFileSync(`${OUT}/diagnosis.txt`, formatTxt(results));
  console.log(`\nWrote ${OUT}/diagnosis.json and diagnosis.txt`);
})();

function formatTxt(results) {
  let out = '# Hero centering diagnosis (before fix)\n\n';
  for (const row of results.widths) {
    out += `## ${row.width}x${row.height}\n`;
    out += `- innerWidth=${row.innerWidth} scrollWidth=${row.scrollWidth} bodyClientWidth=${row.bodyClientWidth}\n`;
    out += `- centerOffset px (cx - innerWidth/2): wordmark=${row.centerOffset.wordmark}, headline=${row.centerOffset.headline}, subcopy=${row.centerOffset.subcopy}, join=${row.centerOffset.join}, discover=${row.centerOffset.discover}, scroll=${row.centerOffset.scroll}\n`;
    out += `- overflowing elements: ${row.overflowing.length}\n`;
    for (const o of row.overflowing) {
      out += `  - ${o.overflowPx}px ${o.tag}#${o.id}.${o.class} right=${o.rect.r} anc=${o.ancestor}\n`;
    }
    out += '\n';
  }
  return out;
}
