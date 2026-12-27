import { expect, open, ROUTES, test } from "./support";

test("every internal link leads to a page that exists, and every #anchor to a section", async ({ page, request }) => {
  test.setTimeout(120_000);
  const links = new Map<string, string>();
  for (const route of ROUTES) {
    await open(page, route);
    const found = await page.locator("a[href]").evaluateAll((all) =>
      all
        .map((a) => a as HTMLAnchorElement)
        .filter((a) => a.origin === location.origin)
        .map((a) => a.pathname + a.search + a.hash),
    );
    for (const link of found) if (!links.has(link)) links.set(link, route);
  }

  const broken: string[] = [];
  const pages = new Map<string, string>();
  for (const [link, from] of links) {
    const [path, anchor] = link.split("#");
    if (!pages.has(path)) {
      const response = await request.get(path);
      pages.set(path, response.ok() ? await response.text() : "");
    }
    const html = pages.get(path)!;
    if (!html) broken.push(`${link} (from ${from}): page not found`);
    else if (anchor && !html.includes(`id="${decodeURIComponent(anchor)}"`)) {
      await open(page, path);
      if (!(await page.locator(`[id="${decodeURIComponent(anchor)}"]`).count()))
        broken.push(`${link} (from ${from}): section not found`);
    }
  }
  expect(broken).toEqual([]);
});

test("no link is empty or a placeholder", async ({ page }) => {
  test.setTimeout(120_000);
  const bad: string[] = [];
  for (const route of ROUTES) {
    await open(page, route);
    const found = await page
      .locator('a:not([href]), a[href=""], a[href="#"], a[href^="javascript"]')
      .evaluateAll((all) => all.map((a) => a.outerHTML.slice(0, 120)));
    bad.push(...found.map((html) => `${route}: ${html}`));
  }
  expect(bad).toEqual([]);
});
