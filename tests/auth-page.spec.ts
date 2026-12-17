import { test, expect } from "@playwright/test";

const breakpoints = [
  { name: "1920x1080", width: 1920, height: 1080 },
  { name: "1366x768", width: 1366, height: 768 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "768x1024", width: 768, height: 1024 },
];

test.describe("/auth page polish", () => {
  for (const bp of breakpoints) {
    test.describe(`@ ${bp.name}`, () => {
      test.use({ viewport: { width: bp.width, height: bp.height } });

      test("loads without console errors", async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (err) => errors.push(err.message));
        page.on("console", (msg) => {
          if (msg.type() === "error") errors.push(msg.text());
        });

        await page.goto("/auth");
        await expect(page.locator("h1")).toBeVisible();
        await expect(page.locator('role=tab[name="Log in"]')).toBeVisible();
        await expect(page.locator('role=tab[name="Create account"]')).toBeVisible();

        expect(errors).toEqual([]);
      });

      test("has no vertical seam between halves", async ({ page }) => {
        await page.goto("/auth");
        // Single shared base gradient across the whole wrapper
        const wrapper = page.locator("div[style*='linear-gradient(120deg']");
        await expect(wrapper).toBeVisible();

        // Both columns are transparent (no background seam)
        const grid = page.locator('div[class*="lg:grid-cols-2"]');
        await expect(grid).toBeVisible();
        const rightColumn = grid.locator("> div").last();
        await expect(rightColumn).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      });

      test("card height changes when switching tabs", async ({ page }) => {
        await page.goto("/auth");
        const createAccount = page.locator('role=tab[name="Create account"]');
        const login = page.locator('role=tab[name="Log in"]');

        const loginBox = await page.locator("form").boundingBox();
        await createAccount.click();
        await page.waitForTimeout(300);
        const signupBox = await page.locator("form").boundingBox();

        expect(signupBox).not.toBeNull();
        expect(
          Math.abs((signupBox!.height || 0) - (loginBox!.height || 0))
        ).toBeGreaterThan(0);

        await login.click();
        await page.waitForTimeout(300);
        await expect(login).toHaveAttribute("aria-selected", "true");
      });

      test("Back to home navigates to /", async ({ page }) => {
        await page.goto("/auth");
        await page.getByRole("link", { name: /Back to home/ }).click();
        await expect(page).toHaveURL("/");
      });
    });
  }

  test("below 1024px shows only wordmark + tagline centered", async ({ page }) => {
    test.use({ viewport: { width: 767, height: 1024 } });
    await page.goto("/auth");

    const wordmark = page.locator("h2:has-text('INFLUZWORLD')");
    const tagline = page.locator("p:has-text('Where talent meets brands')");
    await expect(wordmark).toBeVisible();
    await expect(tagline).toBeVisible();

    const featureLines = page.locator('text="48-hour managed edits"');
    await expect(featureLines).toBeHidden();
  });
});
