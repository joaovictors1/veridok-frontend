import type { Locator, Page } from "@playwright/test";
import { expect, open, ROUTES, test } from "./support";

const PANEL_SHELL_ROUTES = ["/client/dashboard", "/admin/overview"];

/**
 * Presses every enabled button of every screen, each on a fresh page, and expects something to happen: the screen
 * changes, a dialog opens, a file downloads, the page scrolls or something is copied. A button that does nothing is a bug.
 * The bars around the panel are the same everywhere, so they are pressed on one screen of each area.
 */
const PARTS = ROUTES.flatMap((route) => {
  // The landing page has many more buttons than the rest: its presses are shared between workers.
  const of = route === "/" ? 4 : 1;
  return Array.from({ length: of }, (_, part) => ({ route, part, of }));
});

for (const { route, part, of } of PARTS) {
  test(`every button of ${route} does something (${part + 1}/${of})`, async ({ page, context }) => {
    test.setTimeout(120_000);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const scope =
      /^\/(client|admin)\/(?!login|register|reset-password|confirm-email)/.test(route) &&
      !PANEL_SHELL_ROUTES.includes(route)
        ? "main button"
        : "button";

    await open(page, route);
    const total = await page.locator(scope).count();
    const dead: string[] = [];
    for (let index = part; index < total; index += of) {
      if (index > part) await open(page, route);
      const button = page.locator(scope).nth(index);
      if (!(await button.isVisible()) || !(await button.isEnabled())) continue;
      const label = (await button.getAttribute("aria-label")) ?? (await button.innerText()).trim();
      // The option already chosen has nothing left to do.
      const chosen = await button.evaluate((b) =>
        ["aria-pressed", "aria-selected", "aria-checked", "aria-current"].some(
          (a) => !["false", null].includes(b.getAttribute(a)),
        ),
      );
      if (!(await reacts(page, button)) && !chosen) dead.push(`#${index} "${label}"`);
    }
    expect(dead, "buttons that do nothing").toEqual([]);
  });
}

test("the check itself notices a button that does nothing", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  for (const route of ["/", "/client/dashboard", "/admin/overview"]) {
    await open(page, route);
    await page.evaluate(() => {
      const dead = document.createElement("button");
      dead.textContent = "botão morto";
      dead.style.cssText = "position:fixed;top:40%;left:40%;z-index:99999";
      document.body.append(dead);
    });
    expect(await reacts(page, page.getByText("botão morto")), route).toBe(false);
  }
});

/**
 * Presses the button and tells whether the page answered. Screens with animations change by themselves, so whatever
 * was already moving while the pointer rested on the button does not count, nor do style-only changes.
 */
async function reacts(page: Page, button: Locator): Promise<boolean> {
  let downloaded = false;
  page.once("download", () => (downloaded = true));
  const state = () =>
    button.evaluate((b) => ["aria-expanded", "aria-current", "aria-selected"].map((a) => b.getAttribute(a)).join());
  await button.scrollIntoViewIfNeeded();
  const resting = await state();
  await button.hover();
  await page.evaluate(async () => {
    await navigator.clipboard.writeText("");
    const w = window as unknown as { armed: boolean; changed: boolean };
    const restless = new Set<Node>();
    w.armed = false;
    w.changed = false;
    new MutationObserver((records) => {
      for (const { target, attributeName } of records) {
        if (attributeName === "style") continue;
        if (!w.armed) restless.add(target);
        else if (!restless.has(target)) w.changed = true;
      }
    }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true });
    await new Promise((resolve) => setTimeout(resolve, 400));
    w.armed = true;
  });
  // Menus and step lists that already answered to the pointer have nothing left for the click.
  if ((await state()) !== resting) return true;
  const url = page.url();
  const scroll = await page.evaluate(() => scrollY);
  await button.click();

  const answered = async () =>
    downloaded ||
    page.url() !== url ||
    (await page
      .evaluate(async (before) => {
        const w = window as unknown as { changed?: boolean };
        return w.changed !== false || Math.abs(scrollY - before) > 5 || (await navigator.clipboard.readText()) !== "";
      }, scroll)
      // The page was replaced while we looked: the button navigated.
      .catch(() => true));
  return expect
    .poll(answered, { timeout: 1500 })
    .toBe(true)
    .then(
      () => true,
      () => false,
    );
}
