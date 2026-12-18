import { expect, test } from "@playwright/test";

const publicRoutes = ["/", "/campaigns", "/creators", "/auth"];
const stepTitles = ["Brief", "Match", "48-hour edit", "Escrow payout"];

async function getStepMotion(
  page: import("@playwright/test").Page,
  stepNumber: number
) {
  return page.getByTestId(`how-it-works-step-${stepNumber}`).evaluate((element) => {
    const style = window.getComputedStyle(element);
    const translateX =
      style.transform === "none" ? 0 : new DOMMatrixReadOnly(style.transform).m41;

    return {
      opacity: Number(style.opacity),
      translateX,
    };
  });
}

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

test("How it works steps reveal independently and replay on re-entry", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 700 });
  await page.goto("/");

  const headings = page.locator(".fw-how-step-title");
  await expect(headings).toHaveText(stepTitles);

  const thirdStep = page.getByTestId("how-it-works-step-3");
  const fourthStep = page.getByTestId("how-it-works-step-4");
  await expect.poll(async () => (await getStepMotion(page, 3)).translateX).toBeLessThan(-55);
  await expect.poll(async () => (await getStepMotion(page, 4)).translateX).toBeGreaterThan(55);

  for (let stepNumber = 1; stepNumber <= 4; stepNumber += 1) {
    const step = page.getByTestId(`how-it-works-step-${stepNumber}`);
    await step.scrollIntoViewIfNeeded();
    await expect.poll(async () => (await getStepMotion(page, stepNumber)).opacity).toBeGreaterThan(0.99);
    await expect.poll(async () => Math.abs((await getStepMotion(page, stepNumber)).translateX)).toBeLessThan(1);
  }

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(async () => (await getStepMotion(page, 3)).opacity).toBeLessThan(0.99);
  await expect.poll(async () => (await getStepMotion(page, 4)).opacity).toBeLessThan(0.99);

  await thirdStep.scrollIntoViewIfNeeded();
  await fourthStep.scrollIntoViewIfNeeded();
  await expect.poll(async () => (await getStepMotion(page, 3)).opacity).toBeGreaterThan(0.99);
  await expect.poll(async () => (await getStepMotion(page, 4)).opacity).toBeGreaterThan(0.99);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test("How it works steps are visible without positional motion under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await expect(page.locator(".fw-how-step-title")).toHaveText(stepTitles);
  for (let stepNumber = 1; stepNumber <= 4; stepNumber += 1) {
    const step = page.getByTestId(`how-it-works-step-${stepNumber}`);
    await step.scrollIntoViewIfNeeded();
    await expect.poll(async () => (await getStepMotion(page, stepNumber)).opacity).toBeGreaterThan(0.99);
    await expect.poll(async () => Math.abs((await getStepMotion(page, stepNumber)).translateX)).toBeLessThan(1);
  }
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
