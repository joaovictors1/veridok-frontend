import { expect, open, ROUTES, test } from "./support";

for (const route of ROUTES) {
  test(`${route} opens, has a title and fits the screen`, async ({ page }) => {
    await open(page, route);

    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page).toHaveTitle(/\S/);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, "the page scrolls sideways").toBeLessThanOrEqual(1);
  });
}

test("an unknown address answers 404", async ({ request }) => {
  expect((await request.get("/nao-existe")).status()).toBe(404);
});
