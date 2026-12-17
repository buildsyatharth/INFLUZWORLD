import { test, expect } from "@playwright/test";

const breakpoints = [
  { name: "1920x1020", width: 1920, height: 1020 },
  { name: "1440x800", width: 1440, height: 800 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "390x844", width: 390, height: 844 },
];

test.describe("Header rebuild", () => {
  for (const bp of breakpoints) {
    test.describe(`@ ${bp.name}`, () => {
      test.use({ viewport: { width: bp.width, height: bp.height } });

      test("header is full width at top of page", async ({ page }) => {
        await page.goto("/");
        const header = page.locator("header.site-header");
        await expect(header).toBeVisible();

        const box = await header.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.x).toBe(0);
        expect(box!.width).toBe(bp.width);
      });

      test("wordmark is centered on the page", async ({ page }) => {
        await page.goto("/");
        const wordmark = page.locator(".site-header__wordmark");
        await expect(wordmark).toBeVisible();

        const box = await wordmark.boundingBox();
        const viewportCenter = bp.width / 2;
        const wordmarkCenter = box!.x + box!.width / 2;
        expect(Math.abs(wordmarkCenter - viewportCenter)).toBeLessThanOrEqual(
          2
        );
      });

      test("menu icon is at left padding, plus icon at right padding", async ({
        page,
      }) => {
        await page.goto("/");
        const menuBtn = page.locator(".site-header__side--left .site-header__icon-btn");
        const plusBtn = page.locator(
          ".site-header__side--right .site-header__icon-btn:last-child"
        );

        const menuBox = await menuBtn.boundingBox();
        const plusBox = await plusBtn.boundingBox();
        const header = page.locator("header.site-header");
        const headerBox = await header.boundingBox();

        // Menu icon left edge at left padding
        expect(menuBox!.x).toBeGreaterThanOrEqual(headerBox!.x + 30); // ~32px padding
        // Plus icon right edge at right padding
        expect(plusBox!.x + plusBox!.width).toBeLessThanOrEqual(
          headerBox!.x + headerBox!.width - 30
        );
      });

      test("right-side icons sit at far right, not next to wordmark", async ({
        page,
      }) => {
        await page.goto("/");
        const wordmark = page.locator(".site-header__wordmark");
        const rightIcons = page.locator(".site-header__side--right");

        const wordmarkBox = await wordmark.boundingBox();
        const rightBox = await rightIcons.boundingBox();

        // Right icons container should start after wordmark ends (with gap)
        expect(rightBox!.x).toBeGreaterThan(wordmarkBox!.x + wordmarkBox!.width);
      });

      test("no overlap between header and hero text", async ({ page }) => {
        await page.goto("/");
        const header = page.locator("header.site-header");
        const heroEyebrow = page.locator(".fw-hero-eyebrow");

        const headerBox = await header.boundingBox();
        const eyebrowBox = await heroEyebrow.boundingBox();

        // Eyebrow top should be below header bottom with at least 24px gap
        expect(eyebrowBox!.top - (headerBox!.y + headerBox!.height)).toBeGreaterThanOrEqual(24);
      });

      test("scrollWidth equals innerWidth (no horizontal overflow)", async ({
        page,
      }) => {
        await page.goto("/");
        const dimensions = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        expect(dimensions.scrollWidth).toBe(dimensions.innerWidth);
      });

      test("scrolled state changes header background", async ({ page }) => {
        await page.goto("/");
        const header = page.locator("header.site-header");

        // Top state: transparent
        await expect(header).toHaveClass(/site-header/);
        await expect(header).not.toHaveClass(/site-header--scrolled/);

        // Scroll down
        await page.evaluate(() => window.scrollTo(0, 200));
        await page.waitForTimeout(100);
        await expect(header).toHaveClass(/site-header--scrolled/);
      });

      test("menu overlay opens and header stays visible", async ({ page }) => {
        await page.goto("/");
        const menuBtn = page.locator(
          '.site-header__side--left .site-header__icon-btn[aria-label="Open navigation menu"]'
        );
        await menuBtn.click();

        const menuOverlay = page.locator('[role="dialog"][aria-label="Main navigation"]');
        await expect(menuOverlay).toBeVisible();

        const header = page.locator("header.site-header");
        await expect(header).toBeVisible();
      });

      test("menu icon morphs to X when open", async ({ page }) => {
        await page.goto("/");
        const menuBtn = page.locator(
          '.site-header__side--left .site-header__icon-btn[aria-label="Open navigation menu"]'
        );

        // Menu icon (hamburger)
        const menuIcon = menuBtn.locator("svg");
        await expect(menuIcon).toBeVisible();

        await menuBtn.click();

        // Close icon (X)
        const closeBtn = page.locator(
          '.site-header__side--left .site-header__icon-btn[aria-label="Close navigation menu"]'
        );
        await expect(closeBtn).toBeVisible();
      });
    });
  }

  test("390px mobile: tagline hidden, icons stay in right cell", async ({
    page,
  }) => {
    test.use({ viewport: { width: 390, height: 844 } });
    await page.goto("/");

    const tagline = page.locator(".site-header__tagline");
    await expect(tagline).toBeHidden();

    const rightSide = page.locator(".site-header__side--right");
    await expect(rightSide).toBeVisible();
  });

  test("mobile padding is 16px under 768px", async ({ page }) => {
    test.use({ viewport: { width: 767, height: 1024 } });
    await page.goto("/");

    const inner = page.locator(".site-header__inner");
    const box = await inner.boundingBox();
    // On mobile (max-width: 767px), padding is 0 16px
    // The inner should be inset by 16px from each side
    expect(box!.x).toBeGreaterThanOrEqual(14);
    expect(box!.x + box!.width).toBeLessThanOrEqual(767 - 14);
  });
});
