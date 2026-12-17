import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 360, height: 1020 } });
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.home-hero-join', { state: 'visible', timeout: 60000 });
  await page.waitForTimeout(1500);
  const data = await page.evaluate(() => {
    const rectOf = (el) => !el ? null : { l: r(el).left, t: r(el).top, r: r(el).right, b: r(el).bottom, cx: (r(el).left + r(el).right) / 2, w: r(el).width };
    const r = (el) => el.getBoundingClientRect();
    const header = document.querySelector('header');
    const grid = header?.querySelector('.grid, [class*="grid"]') ?? header;
    const link = Array.from(document.querySelectorAll('header a')).find((a) => a.querySelector('span') && (a.querySelector('span').textContent || '').trim() === 'INFLUZWORLD');
    const span = link?.querySelector('span');
    return {
      innerWidth: window.innerWidth,
      header: rectOf(header),
      grid: rectOf(grid),
      gridClass: grid?.className,
      gridCss: grid ? (getComputedStyle(grid).gridTemplateColumns + ' | gap: ' + getComputedStyle(grid).gap + ' | justify-items: ' + getComputedStyle(grid).justifyItems + ' | padding: ' + getComputedStyle(grid).paddingLeft + ' ' + getComputedStyle(grid).paddingRight) : null,
      link: rectOf(link),
      span: rectOf(span),
      linkClass: link?.className,
      linkCss: link ? (getComputedStyle(link).gridColumn + ' | ' + getComputedStyle(link).justifySelf + ' | width: ' + getComputedStyle(link).width + ' | margin: ' + getComputedStyle(link).marginLeft + ' ' + getComputedStyle(link).marginRight) : null,
      spanCss: span ? (getComputedStyle(span).fontSize + ' letter-spacing: ' + getComputedStyle(span).letterSpacing + ' | display: ' + getComputedStyle(span).display + ' | width: ' + getComputedStyle(span).width) : null,
      zone1: rectOf(document.querySelector('header button')),
      buttons: Array.from(document.querySelectorAll('header button, header a[href="/login"]')).map((b) => ({ tag: b.tagName, rect: rectOf(b), class: b.className })),
    };
  });
  console.log(JSON.stringify(data, null, 2));
  await page.screenshot({ fullPage: true, path: 'c:/Users/DELL/OneDrive/Desktop/projects/influzworld-mvp/docs/qa/repair1/debug-360-header.png' });
  await browser.close();
})();
