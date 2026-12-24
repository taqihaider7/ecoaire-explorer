import { test, expect } from "@playwright/test";

test("filter by scale, inspect a source and close with Escape", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.locator(".card")).toHaveCount(3);
  await page.getByRole("button", { name: "Regional", exact: true }).click();
  await expect(page.locator(".card")).toHaveCount(1);
  await page.locator(".card").click();
  await expect(page.locator(".hoce")).toHaveCount(4);
  await page
    .getByRole("button", { name: /See source for .*Hypothesis/ })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("compare measures and inspect lake adjustments", async ({ page }) => {
  await page.goto("./#compare");
  await page
    .getByRole("button", { name: "Operationalization", exact: true })
    .click();
  await expect(page.locator(".cmp")).toHaveCount(3);
  await expect(page.locator(".tint").first()).toContainText(
    "Which measurements differ?",
  );
  await page.goto("./#evidence/1");
  await expect(page.locator(".dataPoint")).toContainText("p = 0.589");
  await page.getByRole("button", { name: /Unadjusted/ }).click();
  await expect(page.locator(".dataPoint")).toContainText("p = 0.001");
  await page.getByRole("button", { name: /Results · Lake richness/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Raw lake comparison");
});

test("deep links open directly without horizontal page overflow", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const hash of [
    "overview",
    "network",
    "network/H3",
    "studies/2",
    "compare",
    "evidence/0",
    "evidence/1",
    "evidence/2",
    "sources",
  ]) {
    await page.goto("./#" + hash);
    await page.reload();
    await expect(page.locator("h1")).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => null));
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      hash,
    ).toBe(true);
  }
  expect(errors).toEqual([]);
});

test("network filters preserve the three primary tests and their sources", async ({
  page,
}) => {
  await page.goto("./#network");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await expect(page.locator(".leaf")).toHaveCount(10);
  await click("Focal tests");
  await expect(page.locator(".leaf")).toHaveCount(3);
  await click("Neutral 2");
  await expect(page.locator(".leaf")).toHaveCount(2);
  await click("Temperature and area · Neutral");
  await expect(page).toHaveURL(/#network\/H3$/);
  await expect(page.locator(".inspect")).toContainText("p = 0.589");
  await click("Inspect source");
  await expect(page.getByRole("dialog")).toContainText("Figure 2c");
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.locator(".inspect")).toContainText("Temperature and area");
  await click("Zoom in");
  await expect(page.locator(".map-control")).toContainText("125%");
  await click("Reset");
  await expect(page.locator(".leaf")).toHaveCount(10);
  await expect(page.locator(".map-control")).toContainText("100%");
});
