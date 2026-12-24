// Regression checks from the review of d5b39b1. External references stay unopened.
import { test, expect, type Page } from "@playwright/test";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

test("Compare filters the three Operationalization statements", async ({
  page,
}) => {
  await page.goto("./#compare");
  await button(page, "Operationalization").click();
  await expect(
    page.getByRole("button", { name: /See source for .*Operationalization/ }),
  ).toHaveCount(3);
  await expect(
    page.getByRole("button", { name: /See source for .*Hypothesis/ }),
  ).toHaveCount(0);
});

// Leprieur et al. (2008), Table 2, p. 407. The pattern allows the paper's
// original wording as well as the shorter label shown on the chart.
const contributions = [
  ["GDP", "43.06%", /\bGDP\b|gross domestic product/i],
  ["Basin area", "15.08%", /basin area/i],
  ["Urban area (%)", "13.94%", /urban area/i],
  ["Population density", "13.36%", /population density/i],
  ["Altitudinal range", "7.11%", /altitudinal range|altitude range/i],
  ["Native species count", "5.16%", /native (fish )?(species|richness)/i],
  ["Net primary productivity", "2.26%", /net primary productivity|\bNPP\b/i],
] as const;

for (const [label, share, predictor] of contributions) {
  test(`Table 2 source identifies the selected predictor and share for ${label}`, async ({
    page,
  }) => {
    await page.goto("./#evidence/2");
    await button(page, `${label} ${share}`).click();
    await expect(page.locator(".dataPoint")).toContainText(share);
    await button(page, "Table 2 · Contributions").click();
    const modal = page.getByRole("dialog");
    await expect(modal).toBeVisible();
    const source = await modal.innerText();
    expect(source).toContain(share);
    expect(source).toMatch(predictor);
    expect(source).toContain("Table 2");
  });
}

// Habit et al. (2012), Results, p. 1157, paragraph discussing Fig. 2c.
// H1 and H2 are sensitivity analyses. H3 is the adjusted focal analysis.
for (const [id, r, p] of [
  ["H1", "0.400", "0.001"],
  ["H2", "0.206", "0.105"],
  ["H3", "0.069", "0.589"],
]) {
  test(`Explore charts keeps the selected lake analysis ${id}`, async ({
    page,
  }) => {
    await page.goto("./#network/" + id);
    const statistic = "R = " + r + " · p = " + p;
    await expect(page.locator(".inspect")).toContainText(statistic);
    await page
      .getByRole("link", { name: "Explore charts", exact: true })
      .click();
    await expect(page.locator(".dataPoint")).toBeVisible();
    expect(await page.locator(".dataPoint").innerText()).toContain(statistic);
  });
}

for (const [id, title] of [
  ["H3", "Species counts across 63 lakes"],
  ["L1", "What explains basin differences?"],
]) {
  test(`Header Evidence keeps the paper for ${id}`, async ({ page }) => {
    await page.goto("./#network/" + id);
    await expect(page.locator(".inspect")).toContainText(id);
    await page
      .getByRole("navigation")
      .getByRole("link", { name: "Evidence", exact: true })
      .click();
    await expect(page.locator(".dataPoint")).toBeVisible();
    expect(await page.locator("main").innerText()).toContain(title);
  });
}

test("Escape returns focus to the network source button", async ({ page }) => {
  await page.goto("./#network/H3");
  const opener = button(page, "Inspect source");
  await opener.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(opener).toBeFocused({ timeout: 1500 });
});
