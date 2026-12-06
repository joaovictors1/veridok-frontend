// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { THEME_SCRIPT } from "../theme-script";

function run(path: string) {
  window.history.pushState({}, "", path);
  new Function(THEME_SCRIPT)();
  return { theme: document.documentElement.dataset.theme, sidebar: document.documentElement.dataset.sidebar };
}

describe("pre-paint script", () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    delete document.documentElement.dataset.sidebar;
  });

  it("applies the stored theme and collapsed sidebar on panel pages", () => {
    localStorage.setItem("veridok-theme", "dark");
    localStorage.setItem("veridok-sidebar", "collapsed");
    expect(run("/admin/overview")).toEqual({ theme: "dark", sidebar: "collapsed" });
  });

  it("starts the sidebar open unless the rail was chosen", () => {
    expect(run("/admin/overview").sidebar).toBeUndefined();
    localStorage.setItem("veridok-sidebar", "expanded");
    expect(run("/admin/overview").sidebar).toBeUndefined();
  });

  it("leaves the landing and the login pages alone", () => {
    localStorage.setItem("veridok-theme", "dark");
    localStorage.setItem("veridok-sidebar", "collapsed");
    expect(run("/")).toEqual({ theme: undefined, sidebar: undefined });
    expect(run("/client/login")).toEqual({ theme: undefined, sidebar: undefined });
  });
});
