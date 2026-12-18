import { expect, test } from "@playwright/test";

const publicRoutes = ["/", "/campaigns", "/creators", "/auth"];

for (const width of [360, 1440]) {
  test(`public surfaces have no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1020 });
    for (const route of publicRoutes) {
      await page.goto(route);
      await expect(page.locator("body")).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow, `${route} overflows at ${width}px`).toBeLessThanOrEqual(1);
    }
  });
}

test("landing sections and Signal Marquee render with accessible content", async ({ page }) => {
  await page.goto("/");
  for (const id of ["discover-more", "how-it-works", "creators", "brands", "about", "journal", "join"]) {
    await expect(page.locator(`#${id}`)).toBeVisible();
  }

  const marquee = page.getByTestId("signal-marquee").first();
  await expect(marquee).toBeVisible();
  await expect(marquee).toContainText(/NorthEast Weaves/);
  await expect(marquee).toContainText(/Ideas in motion/);
  await expect(marquee.getByTestId("signal-marquee-accessible-text")).not.toBeEmpty();

  const track = page.getByTestId("signal-marquee-track-0");
  await expect(track).toHaveCSS("animation-name", "signal-marquee-travel");
});

test("captures refreshed public surfaces for visual review", async ({ page }) => {
  const shots = [
    { path: "/", name: "landing" },
    { path: "/campaigns", name: "campaigns" },
    { path: "/creators", name: "creators" },
    { path: "/auth", name: "auth" },
  ];

  for (const viewport of [
    { width: 360, height: 1020 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    for (const shot of shots) {
      await page.goto(shot.path);
      await page.screenshot({
        path: `docs/qa/frontpage-refresh/${viewport.width}-${shot.name}.png`,
        fullPage: true,
      });
    }
  }
});

test("Signal Marquee becomes a static word grid under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByTestId("signal-marquee-static").first()).toBeVisible();
  await expect(page.getByTestId("signal-marquee-track-0")).toHaveCount(0);
});

test("campaigns, creators, and auth expose their shared glow layers", async ({ page }) => {
  await page.goto("/campaigns");
  await expect(page.getByTestId("aurora-backdrop")).toBeVisible();
  await expect(page.getByTestId("campaigns-open-briefs")).toContainText("Campaigns");

  await page.goto("/creators");
  await expect(page.getByTestId("aurora-backdrop")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Browse Creators" })).toBeVisible();

  await page.goto("/auth");
  await expect(page.getByTestId("auth-glow-card")).toBeVisible();
});
