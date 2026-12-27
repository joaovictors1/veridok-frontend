import { test as base, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { newAddress } from "./api";
import type { Account } from "./api";

/** Every screen of the site, the client area and the panel. A new page belongs here. ":case" is a real case's id. */
export const ROUTES = [
  "/",
  "/client/login",
  "/client/register",
  "/client/reset-password",
  "/client/confirm-email",
  "/client/dashboard",
  "/client/cases",
  "/client/cases/new",
  "/client/cases/:case",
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

const OPEN_PAGES = /^\/client\/(login|register|reset-password|confirm-email)/;

/** Signs in without the form; by default, the client prepared for the whole run. */
export async function signIn(page: Page, account: Account = JSON.parse(process.env.E2E_CLIENT!)) {
  const response = await page.request.post("/api/session", {
    data: { email: account.email, password: account.password },
    headers: { "x-forwarded-for": newAddress() },
  });
  expect(response.ok(), "sign-in").toBe(true);
}

/** Opens a page and waits until React answers to clicks and the data arrived. Signs in when the page needs it. */
export async function open(page: Page, route: string) {
  if (route.startsWith("/client/") && !OPEN_PAGES.test(route)) {
    const cookies = await page.context().cookies();
    if (!cookies.some((c) => c.name === "veridok_client_refresh")) await signIn(page);
  }
  await page.goto(route.replace(":case", process.env.E2E_CASE_ID!), { waitUntil: "load" });
  await expect(page.getByText(/^Carregando/)).toHaveCount(0);
  await page.waitForFunction(() => {
    const element = document.querySelector("main button, main a, main input");
    return !element || Object.keys(element).some((key) => key.startsWith("__reactProps"));
  });
}
