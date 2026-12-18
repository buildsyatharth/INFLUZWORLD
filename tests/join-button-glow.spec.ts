import { expect, test, type Locator } from "@playwright/test";

const CREAM_SHADOW = "247, 243, 236";

async function expectCreamGlow(button: Locator) {
  const shadow = await button.evaluate((element) =>
    getComputedStyle(element).boxShadow
  );
  expect(shadow).not.toBe("none");
  expect(shadow).toContain(CREAM_SHADOW);
}

async function expectTransparentLabel(button: Locator) {
  const background = await button
    .locator("span")
    .first()
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(background).toBe("rgba(0, 0, 0, 0)");
}

test.describe("Join Influzworld pill glow", () => {
  test("hero pill glows as one rounded box without a cream label rectangle", async ({
    page,
  }) => {
    await page.goto("/");
    const button = page.locator(".fw-hero-join");

    await expect(button).toBeVisible();
    await expect(button).toHaveCSS("box-shadow", "none");
    await expectTransparentLabel(button);

    await button.hover();
    await expectCreamGlow(button);
    await expectTransparentLabel(button);
  });

  test("closing CTA pill glows without a cream label rectangle", async ({
    page,
  }) => {
    await page.goto("/");
    const button = page.locator(".fw-cta-join");
    await button.scrollIntoViewIfNeeded();

    await expect(button).toBeVisible();
    await expect(button).toHaveCSS("box-shadow", "none");
    await expectTransparentLabel(button);

    await button.hover();
    await expectCreamGlow(button);
    await expectTransparentLabel(button);
  });

  test("mobile menu JoinButton glows without a cream label rectangle", async ({
    page,
  }) => {
    await page.goto("/");
    await page
      .locator(
        '.site-header__side--left .site-header__icon-btn[aria-label="Open navigation menu"]'
      )
      .click();

    const dialog = page.getByRole("dialog", { name: "Main navigation" });
    const button = dialog.getByRole("link", { name: /Join Influzworld/i });

    await expect(button).toBeVisible();
    await expect(button).toHaveCSS("box-shadow", "none");
    await expectTransparentLabel(button);

    await button.hover();
    await expectCreamGlow(button);
    await expectTransparentLabel(button);
  });

  test("keyboard focus applies the glow while preserving the focus outline", async ({
    page,
  }) => {
    await page.goto("/");
    const button = page.locator(".fw-hero-join");

    for (let attempt = 0; attempt < 20; attempt += 1) {
      await page.keyboard.press("Tab");
      const focused = await button.evaluate(
        (element) => document.activeElement === element
      );
      if (focused) break;
    }

    await expect(button).toBeFocused();
    await expectCreamGlow(button);
    await expect(button).toHaveCSS("outline-width", "2px");
    await expect(button).toHaveCSS("outline-style", "solid");
    await expectTransparentLabel(button);
  });

  test("reduced motion keeps the glow but removes its transition", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const button = page.locator(".fw-hero-join");

    await button.hover();
    await expectCreamGlow(button);
    await expect(button).toHaveCSS("transition-duration", "0s");
    await expectTransparentLabel(button);
  });
});
