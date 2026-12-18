import { test, expect } from "@playwright/test";

test.describe("Sign-up role picker", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/auth?tab=signup");
    await expect(page.locator("#role-creator")).toBeAttached();
  });

  test("clicking role cards selects the matching radio", async ({ page }) => {
    const creator = page.locator("#role-creator");
    const freelancer = page.locator("#role-freelancer");
    const brand = page.locator("#role-brand");

    await expect(creator).toBeChecked();
    await expect(freelancer).not.toBeChecked();
    await expect(brand).not.toBeChecked();

    await page.locator('label[for="role-brand"]').click();
    await expect(brand).toBeChecked();
    await expect(creator).not.toBeChecked();
    await expect(freelancer).not.toBeChecked();

    await page.locator('label[for="role-freelancer"]').click();
    await expect(freelancer).toBeChecked();
    await expect(brand).not.toBeChecked();
    await expect(creator).not.toBeChecked();

    await page.locator('label[for="role-creator"]').click();
    await expect(creator).toBeChecked();
    await expect(freelancer).not.toBeChecked();
  });

  test("selected card renders the role-colored state", async ({ page }) => {
    const brandLabel = page.locator('label[for="role-brand"]');

    await expect(brandLabel).toHaveCSS("border-color", "rgba(255, 255, 255, 0.10)");
    await page.locator('label[for="role-brand"]').click();
    await expect(brandLabel).toHaveCSS("border-color", "rgb(242, 163, 58)");
    await expect(brandLabel).toHaveCSS("background-color", "rgba(242, 163, 58, 0.15)");

    const freelancerLabel = page.locator('label[for="role-freelancer"]');
    await freelancerLabel.click();
    await expect(freelancerLabel).toHaveCSS("border-color", "rgb(61, 181, 181)");
    await expect(freelancerLabel).toHaveCSS(
      "background-color",
      "rgba(31, 138, 138, 0.15)"
    );
  });

  test("shows Freelancer instead of Editor", async ({ page }) => {
    await expect(page.locator('label[for="role-freelancer"]')).toHaveText("Freelancer");
    await expect(page.locator('label[for="role-editor"]')).toHaveCount(0);
    await expect(page.getByText("Editor", { exact: true })).toHaveCount(0);
  });

  test("?role=freelancer preselects Freelancer", async ({ page }) => {
    await page.goto("/auth?tab=signup&role=freelancer");
    await expect(page.locator("#role-freelancer")).toBeChecked();
  });

  test("legacy ?role=editor maps to Freelancer", async ({ page }) => {
    await page.goto("/auth?tab=signup&role=editor");
    await expect(page.locator("#role-freelancer")).toBeChecked();
  });

  test("submitting sends the selected freelancer role", async ({ page }) => {
    let payload: { role?: string } | null = null;

    await page.route("**/api/auth/register", async (route) => {
      payload = route.request().postDataJSON();
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ ok: true, data: { id: "usr_test" } }),
      });
    });

    await page.locator('label[for="role-freelancer"]').click();
    await page.getByPlaceholder("John Doe").fill("Test User");
    await page.getByPlaceholder("you@example.com").fill("freelancer@example.com");
    await page.getByPlaceholder("••••••••").fill("password123");
    await page.getByRole("button", { name: "Create account" }).click();

    await expect.poll(() => payload?.role).toBe("freelancer");
  });
});

test.describe("Freelancer navigation and dashboard", () => {
  test("header quick action links to the preselected Freelancer role", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open actions" }).click();

    const action = page.getByRole("menu").getByRole("link", { name: "Become a freelancer" });
    await expect(action).toBeVisible();
    await expect(action).toHaveAttribute(
      "href",
      "/auth?tab=signup&role=freelancer"
    );

    await action.click();
    await expect(page).toHaveURL(/\/auth\?tab=signup&role=freelancer/);
    await expect(page.locator("#role-freelancer")).toBeChecked();
  });

  test("full-screen menu links to the freelancers talent section", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open navigation menu" }).click();

    const menu = page.getByRole("dialog", { name: "Main navigation" });
    await expect(menu.getByRole("link", { name: "Freelancers" })).toBeVisible();
    await menu.getByRole("link", { name: "Freelancers" }).click();

    await expect(page).toHaveURL(/#freelancers$/);
    await expect(
      page.locator("section#freelancers button[aria-selected='true']")
    ).toHaveText("Freelancers");
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  });

  test("dashboard links to the Freelancer Portal and legacy URL redirects", async ({
    page,
  }) => {
    await page.goto("/dashboard");

    const card = page.getByRole("link", { name: /I'm a Freelancer/ });
    await expect(card).toBeVisible();
    await expect(card).toHaveAttribute("href", "/dashboard/freelancer");
    await expect(card).toContainText("View freelance jobs, manage assignments");
    await expect(card).toContainText("Enter Freelancer Portal");

    await page.goto("/dashboard/freelancer");
    await expect(page.getByRole("heading", { name: "Freelancer Portal" })).toBeVisible();

    await page.goto("/dashboard/editor");
    await expect(page).toHaveURL(/\/dashboard\/freelancer$/);
  });
});
