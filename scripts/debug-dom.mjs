import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1020 } });
  const logs = [];
  page.on('console', (m) => logs.push(`${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => logs.push('PAGE ERROR: ' + e.message));
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(6000);
  const data = await page.evaluate(() => ({
    readyState: document.readyState,
    htmlLen: document.documentElement.innerHTML.length,
    hasHomeHero: !!document.querySelector('.home-hero'),
    hasJoin: !!document.querySelector('.home-hero-join'),
    bodyClass: document.body.className,
    visible: Array.from(document.querySelectorAll('*')).filter((el) => el.offsetParent !== null || el.getBoundingClientRect().width > 0).length,
    joinEl: document.querySelector('.home-hero-join')?.outerHTML?.slice(0, 300),
    firstSpanText: document.querySelector('span')?.textContent,
  }));
  console.log(JSON.stringify(data, null, 2));
  console.log('LOGS:', logs.slice(-10).join('\n'));
  await page.screenshot({ fullPage: true, path: 'c:/Users/DELL/OneDrive/Desktop/projects/influzworld-mvp/docs/qa/repair1/debug-1920.png' });
  await browser.close();
})();
