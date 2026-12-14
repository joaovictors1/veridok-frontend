import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles/tokens.css", "utf8");
const block = (selector: string) => {
  const start = css.indexOf(`${selector} {`);
  return css.slice(start, css.indexOf("\n}", start));
};

describe("design tokens", () => {
  it.each(["--canvas", "--surface-inset", "--nav-active-bg", "--nav-active-ink"])("%s exists in both themes", (t) => {
    expect(block(":root")).toContain(`${t}:`);
    expect(block(':root[data-theme="dark"]')).toContain(`${t}:`);
  });
  it.each([
    ["--logo-bright", "#1553E8", "#3d7bff"],
    ["--logo-deep", "#0e2a8a", "#1d3fae"],
  ])("%s is themed", (t, light, dark) => {
    expect(block(":root")).toContain(`${t}: ${light}`);
    expect(block(':root[data-theme="dark"]')).toContain(`${t}: ${dark}`);
  });
  it("titles default to the sans voice", () => {
    expect(block(":root")).toMatch(/--font-title:\s*var\(--font-sans\)/);
    expect(block(":root")).toMatch(/--title-weight:\s*600/);
  });
  it("ships no gold or purple", () => {
    expect(css).not.toMatch(/#(d4af37|c9a227|b8860b|ffd700|8b5cf6|a78bfa)/i);
  });
});
