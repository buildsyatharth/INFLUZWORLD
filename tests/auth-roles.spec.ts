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
    await expect(freelancerLabel).toHaveCSS("border-color", "rgb(108, 123, 242)");
    await expect(freelancerLabel).toHaveCSS(
      "background-color",
      "rgba(76, 94, 214, 0.20)"
    );
  });

  test("role selection crossfades the page-wide accent layer", async ({ page }) => {
    const creatorAccent = page.getByTestId("auth-role-accent-creator");
    const freelancerAccent = page.getByTestId("auth-role-accent-freelancer");
    const brandAccent = page.getByTestId("auth-role-accent-brand");

    await expect(creatorAccent).toHaveCSS("opacity", "1");
    await expect(freelancerAccent).toHaveCSS("opacity", "0");
    await expect(brandAccent).toHaveCSS("opacity", "0");

    await page.locator('label[for="role-freelancer"]').click();
    await expect(freelancerAccent).toHaveCSS("opacity", "1");
    await expect(creatorAccent).toHaveCSS("opacity", "0");
    await expect(brandAccent).toHaveCSS("opacity", "0");

    await page.locator('label[for="role-brand"]').click();
    await expect(brandAccent).toHaveCSS("opacity", "1");
    await expect(creatorAccent).toHaveCSS("opacity", "0");
    await expect(freelancerAccent).toHaveCSS("opacity", "0");
  });

  test("login returns the page background to neutral", async ({ page }) => {
    const creatorAccent = page.getByTestId("auth-role-accent-creator");
    const freelancerAccent = page.getByTestId("auth-role-accent-freelancer");
    const brandAccent = page.getByTestId("auth-role-accent-brand");

    await page.locator('label[for="role-freelancer"]').click();
    await expect(freelancerAccent).toHaveCSS("opacity", "1");

    await page.getByRole("tab", { name: "Log in" }).click();
    await expect(creatorAccent).toHaveCSS("opacity", "0");
    await expect(freelancerAccent).toHaveCSS("opacity", "0");
    await expect(brandAccent).toHaveCSS("opacity", "0");

    await page.getByRole("tab", { name: "Create account" }).click();
    await expect(freelancerAccent).toHaveCSS("opacity", "1");
    await expect(page.locator("#role-freelancer")).toBeChecked();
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

  test("legacy dashboard role URLs redirect to the session-guarded dashboard", async ({
    page,
  }) => {
    for (const path of [
      "/dashboard/creator",
      "/dashboard/freelancer",
      "/dashboard/editor",
      "/dashboard/brand",
    ]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/auth\?tab=login$/);
    }
  });
});

test.describe("Session auth", () => {
  test("wrong password shows an inline error", async ({ page }) => {
    await page.goto("/auth");
    await page.getByPlaceholder("you@example.com").fill("demo.creator@influzworld.dev");
    await page.getByPlaceholder("••••••••").fill("wrong-password");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page.getByText("Invalid email or password")).toBeVisible();
    await expect(page).toHaveURL(/\/auth/);
  });

  test("login sets an httpOnly session cookie and me reports the user", async ({
    page,
  }) => {
    await page.goto("/auth");
    await page.getByPlaceholder("you@example.com").fill("demo.creator@influzworld.dev");
    await page.getByPlaceholder("••••••••").fill("password123");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    const cookies = await page.context().cookies();
    const session = cookies.find((cookie) => cookie.name === "session");
    expect(session).toBeTruthy();
    expect(session?.httpOnly).toBeTruthy();

    const me = await page.request.get("/api/auth/me");
    expect(me.ok()).toBeTruthy();
    const body = await me.json();
    expect(body.data.user.email).toBe("demo.creator@influzworld.dev");
    expect(body.data.user.role).toBe("creator");
  });

  test("me returns 401 without a session cookie", async ({ page }) => {
    await page.context().clearCookies();
    const me = await page.request.get("/api/auth/me");
    expect(me.status()).toBe(401);
  });

  test("logout clears the cookie and blocks the dashboard", async ({ page }) => {
    await page.goto("/auth");
    await page
      .getByRole("button", { name: "Use demo account — Freelancer" })
      .click();
    await expect(page).toHaveURL(/\/dashboard$/);

    await page.getByRole("button", { name: "Logout" }).click();
    await expect(page).toHaveURL(/\/auth\?tab=login$/);

    const cookies = await page.context().cookies();
    const session = cookies.find((cookie) => cookie.name === "session");
    expect(session?.value ?? "").toBe("");

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/auth\?tab=login$/);
  });
});
