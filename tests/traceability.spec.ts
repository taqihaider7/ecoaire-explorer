import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import type dataset from "../research/EcoAIRE_Studies.json";

const { studies }: typeof dataset = JSON.parse(
  readFileSync("research/EcoAIRE_Studies.json", "utf8"),
);
const nav = (page: Page, name: string) =>
  page.getByRole("navigation").getByRole("link", { name, exact: true });
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const selected = (page: Page) => page.locator('.bar[aria-pressed="true"]');

test("Each Gu treatment cites its mean, both counts and the across-treatment regression", async ({
  page,
}) => {
  await page.goto("./#evidence/0");
  const modal = page.getByRole("dialog");
  for (const [i, mean] of ["1.98", "1.02", "0.89", "0.64", "0.38"].entries()) {
    await button(page, i + " native species " + mean + " g/g").click();
    await expect(page).toHaveURL(new RegExp("#evidence/0/G4-" + i + "$"));
    await page.reload();
    await expect(selected(page)).toContainText(mean + " g/g");
    const detail =
      i +
      " native species · " +
      (i + 1) +
      " total species including tilapia · " +
      mean +
      " g/g";
    await expect(page.locator(".dataPoint")).toContainText(detail);
    const open = button(page, "Figure 6 · Growth");
    await open.click();
    await expect(modal).toContainText(detail);
    await expect(modal).toContainText("Regression across all treatments");
    await expect(modal).toContainText("R² = 0.673 · p < 0.001");
    await expect(modal).toContainText(
      "Figure 6, p. 07p8, " + (i + 1) + " total species",
    );
    await button(page, "Close dialog").click();
    await expect(open).toBeFocused();
  }
});

test("Every sorted basin bar retains the exact Table 2 row and value after a reload", async ({
  page,
}) => {
  await page.goto("./#evidence/2");
  const modal = page.getByRole("dialog");
  const rows = [...studies[2].series!.values]
    .filter((r) => "share" in r)
    .sort((a, b) => b.share - a.share);
  await expect(page.locator(".bar")).toHaveCount(7);
  for (const [index, r] of rows.entries()) {
    const bar = page.locator(".bar").nth(index);
    await expect(bar).toContainText(r.predictor);
    await bar.click();
    await expect(page).toHaveURL(new RegExp("#evidence/2/" + r.id + "$"));
    await page.reload();
    await expect(selected(page)).toContainText(r.predictor);
    const share = r.share.toFixed(2) + "%";
    await expect(page.locator(".dataPoint")).toContainText(
      r.predictor + " · " + share,
    );
    await button(page, "Table 2 · Contributions").click();
    await expect(modal.locator("h2")).toHaveText(r.source_label);
    await expect(modal).toContainText(r.locator);
    await expect(modal).toContainText(share);
    if (r.id !== "L2") await expect(modal).not.toContainText("5.16%");
    await expect(
      modal.getByRole("link", { name: "Read full text" }),
    ).toHaveAttribute("href", studies[2].series!.url!);
    await page.keyboard.press("Escape");
  }
});

test("Lake analyses survive node clicks, study and evidence headers, history and reload", async ({
  page,
}) => {
  for (const [id, label, statistic] of [
    ["H1", "Raw counts", "R = 0.400 · p = 0.001"],
    ["H2", "Temperature adjustment", "R = 0.206 · p = 0.105"],
    ["H3", "Temperature and area", "R = 0.069 · p = 0.589"],
  ]) {
    await page.goto("./#network");
    await page.getByRole("button", { name: new RegExp(label) }).click();
    await expect(page.locator(".inspect")).toContainText(statistic);
    await nav(page, "Studies").click();
    await expect(page).toHaveURL(new RegExp("#studies/1/" + id + "$"));
    await expect(page.locator("h1")).toHaveText(
      "Salmonids in Patagonian lakes",
    );
    await nav(page, "Evidence").click();
    await expect(page).toHaveURL(new RegExp("#evidence/1/" + id + "$"));
    await page.reload();
    await expect(page.locator(".dataPoint")).toContainText(statistic);
    await button(page, "Results · Lake richness").click();
    const modal = page.getByRole("dialog");
    await expect(modal).toContainText(statistic);
    await expect(modal).toContainText(
      studies[1].findings.find((f) => f.id === id)!.locator,
    );
    await page.keyboard.press("Escape");
    await nav(page, "Network").click();
    await expect(page.locator(".inspect")).toContainText(statistic);
    await page.goBack();
    await expect(page.locator(".dataPoint")).toContainText(statistic);
    await page.goForward();
    await expect(page.locator(".inspect")).toContainText(statistic);
  }
});

test("Network findings without bars keep their own statistic and source", async ({
  page,
}) => {
  for (const [i, id] of [
    [0, "G1"],
    [0, "G2"],
    [0, "G3"],
    [0, "G4"],
    [1, "H4"],
    [2, "L1"],
  ] as const) {
    const f = studies[i].findings.find((f) => f.id === id)!;
    await page.goto("./#network/" + id);
    await expect(page.locator(".inspect h2")).toHaveText(f.label);
    await page.getByRole("link", { name: "Explore charts" }).click();
    const panel = page.locator(".selected-finding");
    await expect(panel).toContainText(f.label);
    await expect(selected(page)).toHaveCount(0);
    await expect(page.locator(".layout")).toContainText("Related chart");
    await panel.getByRole("button").click();
    await expect(page.getByRole("dialog")).toContainText(f.locator);
    await page.keyboard.press("Escape");
    if (id === "L1") {
      await expect(panel).toContainText("−0.034 · p = 0.400");
      await page.reload();
      await nav(page, "Studies").click();
      await expect(page).toHaveURL(/#studies\/2\/L1$/);
      await nav(page, "Evidence").click();
      await expect(panel).toContainText("−0.034 · p = 0.400");
    }
  }
});

test("All twelve study components and ten findings show the correct source", async ({
  page,
}) => {
  for (const [i, s] of studies.entries()) {
    const modal = page.getByRole("dialog");
    await page.goto("./#studies/" + i);
    for (const [index, k] of (["H", "O", "C", "E"] as const).entries()) {
      await page.locator(".hoce").nth(index).getByRole("button").click();
      await expect(modal).toContainText(s.hoce[k].text);
      await expect(modal).toContainText(s.hoce[k].locator);
      await expect(
        modal.getByRole("link", { name: "Publisher" }),
      ).toHaveAttribute("href", s.doi_url);
      await page.keyboard.press("Escape");
    }
    await page.goto("./#evidence/" + i);
    for (const f of s.findings) {
      await page.locator(".find").filter({ hasText: f.label }).click();
      await expect(modal).toContainText(f.summary);
      await expect(modal).toContainText(f.locator);
      await expect(
        modal.getByRole("link", { name: "Read full text" }),
      ).toHaveAttribute("href", f.url);
      await page.keyboard.press("Escape");
    }
  }
});

test("Invalid and cross-study selections never silently show a different paper", async ({
  page,
}) => {
  for (const hash of [
    "network/unknown",
    "evidence/0/H3",
    "evidence/2/G4-0",
    "studies/1/L1",
    "evidence/3",
    "evidence/2/gdp/extra",
  ]) {
    await page.goto("./#" + hash);
    await expect(page.locator("h1")).toHaveText("Selection unavailable");
    await expect(page.locator(".bar")).toHaveCount(0);
    await page.getByRole("link", { name: "Browse the studies" }).click();
    await expect(page.locator(".card")).toHaveCount(3);
  }
});

test("Network filters work after a direct link and history restores hidden results", async ({
  page,
}) => {
  await page.goto("./#network/H1");
  await expect(page.locator(".inspect h2")).toBeInViewport();
  await button(page, "Focal tests").click();
  await expect(page).toHaveURL(/#network$/);
  await expect(page.locator(".leaf")).toHaveCount(3);
  await page.goBack();
  await expect(page.locator('.leaf[aria-pressed="true"]')).toContainText(
    "Raw counts",
  );
  await expect(page.locator(".leaf")).toHaveCount(10);
  await button(page, "Neutral 3").click();
  await expect(page.locator(".leaf")).toHaveCount(3);
  await page.goBack();
  await expect(page.locator(".leaf")).toHaveCount(10);
});

test("Back and Forward preserve chart selection and keyboard focus follows page changes", async ({
  page,
}) => {
  await page.goto("./#evidence/2/gdp");
  await expect(selected(page)).toContainText("43.06%");
  await button(page, "Native species count 5.16%").click();
  await expect(selected(page)).toContainText("5.16%");
  await page.goBack();
  await expect(selected(page)).toContainText("43.06%");
  await page.goForward();
  await expect(selected(page)).toContainText("5.16%");
  await button(page, "Field guide").click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "Compare studies" })
    .click();
  await expect(page.locator("h1")).toHaveText("One hypothesis, three tests");
  await expect(page.locator("h1")).toBeFocused();
});

test("Downloaded CSV and JSON match the reviewed files byte for byte", async ({
  page,
}) => {
  await page.goto("./#sources");
  for (const name of ["EcoAIRE_HOCE.csv", "EcoAIRE_Studies.json"]) {
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.locator('a[download="' + name + '"]').click(),
    ]);
    expect(download.suggestedFilename()).toBe(name);
    expect(readFileSync(await download.path())).toEqual(
      readFileSync("research/" + name),
    );
  }
});

test("Chart-only selections survive a detour through their parent network node", async ({
  page,
}) => {
  for (const [hash, parent, value] of [
    ["0/G4-2", "G4/G4-2", "0.89 g/g"],
    ["2/gdp", "leprieur2008/gdp", "43.06%"],
  ]) {
    await page.goto("./#evidence/" + hash);
    await nav(page, "Network").click();
    await expect(page).toHaveURL(new RegExp("#network/" + parent + "$"));
    await page.reload();
    await expect(page.locator(".inspect .tint")).toContainText(value);
    await expect(page.locator(".leaf")).toHaveCount(10);
    await page.getByRole("link", { name: "Explore charts" }).click();
    await expect(selected(page)).toContainText(value);
  }
  await page.goto("./#network/L1/gdp");
  await expect(page.locator("h1")).toHaveText("Selection unavailable");
});

test("The Table 1 link reveals the directional test above the chart", async ({
  page,
}) => {
  await page.goto("./#evidence/2/gdp");
  await page.getByRole("link", { name: "Table 1 test" }).click();
  const panel = page.locator(".selected-finding");
  await expect(panel).toContainText("−0.034 · p = 0.400");
  await expect(panel.locator("h2")).toBeInViewport();
  await expect(selected(page)).toHaveCount(0);
});
