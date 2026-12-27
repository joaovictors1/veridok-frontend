import { test as base, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

/** Every screen of the site, the client area and the panel. A new page belongs here. */
export const ROUTES = [
  "/",
  "/client/login",
  "/client/register",
  "/client/dashboard",
  "/client/cases",
  "/client/cases/VD-1042",
  "/client/profile",
  "/client/requests",
  "/admin/login",
  "/admin/overview",
  "/admin/cases",
  "/admin/cases/VD-1042",
  "/admin/users",
  "/admin/users/u-001",
  "/admin/users/u-001/cases",
  "/admin/change-requests/pending",
  "/admin/finance",
  "/admin/reports",
  "/admin/reports/L-2026-038",
  "/admin/access-log",
  "/admin/integrity",
  "/admin/audit-export",
  "/admin/team",
  "/admin/team/e-01",
  "/admin/settings",
];

/** Fails any test in which the page throws, logs an error or misses one of its own files. */
export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page, baseURL }, use) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(`exception: ${error.message}`));
      page.on("console", (message) => {
        if (message.type() === "error") problems.push(`console: ${message.text()}`);
      });
      page.on("response", (response) => {
        if (response.status() >= 400 && response.url().startsWith(baseURL!))
          problems.push(`${response.status()}: ${response.url()}`);
      });
      await use(problems);
      expect(problems, "the page reported errors").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** Opens a page and waits until React answers to clicks. */
export async function open(page: Page, route: string) {
  await page.goto(route, { waitUntil: "load" });
  await page.waitForFunction(() => {
    const element = document.querySelector("main button, main a, main input");
    return !element || Object.keys(element).some((key) => key.startsWith("__reactProps"));
  });
}
