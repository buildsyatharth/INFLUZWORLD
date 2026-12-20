import { test, expect } from "@playwright/test";

test.describe("Post-login dashboard", () => {
  test("demo creator login lands on the Creator section", async ({ page }) => {
    await page.goto("/auth");
    await page
      .getByRole("button", { name: "Use demo account — Creator" })
      .click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole("button", { name: "Creator" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(
      page.getByRole("heading", { name: "Creator Dashboard" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Freelancer" })).toHaveCount(
      0,
    );
    await expect(page.getByText("Freelancer Dashboard")).toHaveCount(0);
  });

  test("demo freelancer login lands on the Freelancer section", async ({
    page,
  }) => {
    await page.goto("/auth");
    await page
      .getByRole("button", { name: "Use demo account — Freelancer" })
      .click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(
      page.getByRole("button", { name: "Freelancer" }),
    ).toHaveAttribute("aria-selected", "true");
    await expect(
      page.getByRole("heading", { name: "Freelancer Dashboard" }),
    ).toBeVisible();
    await expect(page.getByText("Available Jobs")).toBeVisible();
    await expect(page.getByText("Open Jobs")).toBeVisible();
    await expect(page.locator("article").first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Creator" })).toHaveCount(
      0,
    );
  });

  test("anonymous dashboard visit redirects to the login tab", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/auth\?tab=login$/);
  });

  test("logout clears the session and re-guards the dashboard", async ({
    page,
  }) => {
    await page.goto("/auth");
    await page
      .getByRole("button", { name: "Use demo account — Creator" })
      .click();
    await expect(page).toHaveURL(/\/dashboard$/);

    await page.getByRole("button", { name: "Logout" }).click();
    await expect(page).toHaveURL(/\/auth\?tab=login$/);

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/auth\?tab=login$/);
  });

  test("registering a freelancer shows the Freelancer section", async ({
    page,
  }) => {
    const email = `freelancer-${Date.now()}@example.com`;

    await page.goto("/auth?tab=signup");
    await page.getByPlaceholder("John Doe").fill("Test Freelancer");
    await page.getByPlaceholder("you@example.com").fill(email);
    await page.getByPlaceholder("••••••••").fill("password123");
    await page.locator('label[for="role-freelancer"]').click();
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page).toHaveURL(/\/dashboard$/);

    const me = await page.request.get("/api/auth/me");
    expect(me.ok()).toBeTruthy();
    const body = await me.json();
    expect(body.data.user.role).toBe("freelancer");

    await expect(
      page.getByRole("button", { name: "Freelancer" }),
    ).toHaveAttribute("aria-selected", "true");
  });
});
