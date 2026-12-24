import { test, expect } from "@playwright/test";

test("Production policy permits local fonts, art, chart widths and network layout without outside requests", async ({
  page,
  baseURL,
}) => {
  const unexpected: string[] = [];
  const base = new URL(baseURL!);
  page.on("pageerror", (error) => unexpected.push(error.message));
  page.on("requestfailed", (req) => unexpected.push(req.url()));
  page.on("request", (req) => {
    const url = new URL(req.url());
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname))
      unexpected.push(req.url());
  });
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (e) => {
      document.documentElement.dataset.blocked =
        e.violatedDirective + " " + e.blockedURI;
    });
  });
  await page.goto("./");
  await expect(page.locator(".card")).toHaveCount(3);
  const csp = await page
    .locator('meta[http-equiv="Content-Security-Policy"]')
    .getAttribute("content");
  expect(csp).toContain("default-src 'none'");
  expect(csp).toContain("connect-src 'none'");
  expect(csp).not.toContain("unsafe-");
  await expect(
    page.locator(
      'script[integrity^="sha384-"],link[rel="stylesheet"][integrity^="sha384-"]',
    ),
  ).toHaveCount(2);
  await expect(page.locator(".hero .art")).toHaveCSS(
    "background-image",
    /fish\.webp/,
  );
  await page.evaluate(() => document.fonts.ready.then(() => true));
  expect(
    await page.evaluate(
      () => [...document.fonts].filter((f) => f.status === "loaded").length,
    ),
  ).toBeGreaterThanOrEqual(2);
  await page.goto("./#network/H1");
  await expect(page.locator(".inspect h2")).toBeInViewport();
  await expect(page.locator(".leaf")).toHaveCount(10);
  expect(
    await page
      .locator(".leaf")
      .evaluateAll(
        (nodes) =>
          new Set(nodes.map((el) => el.getBoundingClientRect().left)).size,
      ),
  ).toBeGreaterThan(4);
  await page.goto("./#evidence/2/gdp");
  const bar = page.locator('.bar[aria-pressed="true"] i');
  await expect(page.locator(".dataPoint")).toContainText("43.06%");
  const fraction = await bar.evaluate(
    (el) =>
      parseFloat(getComputedStyle(el, "::before").width) /
      el.getBoundingClientRect().width,
  );
  expect(fraction).toBeCloseTo(0.4306, 2);
  await page.goto("./#sources");
  await expect(page.locator("a[download]")).toHaveCount(2);
  expect(
    await page.evaluate(() => document.documentElement.dataset.blocked),
  ).toBeUndefined();
  expect(unexpected).toEqual([]);
});

test("Publication links have HTTPS, referrer protection and isolated tabs", async ({
  page,
}) => {
  await page.goto("./#sources");
  await expect(page.locator('meta[name="referrer"]')).toHaveAttribute(
    "content",
    "no-referrer",
  );
  const links = page.locator('main a[href^="http"]');
  expect(await links.count()).toBeGreaterThanOrEqual(9);
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute("href", /^https:\/\//);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
});
