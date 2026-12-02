import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DUR, EASE } from "../tokens";

const css = readFileSync(join(process.cwd(), "src/styles/tokens.css"), "utf8");
const rootBlock = css.slice(css.indexOf(":root {"), css.indexOf("}", css.indexOf(":root {")));

function cssVar(name: string): string {
  const match = rootBlock.match(new RegExp(`${name}:\s*([^;]+);`));
  if (!match) throw new Error(`${name} not found in :root`);
  return match[1].trim();
}

function cssMs(name: string): number {
  return parseFloat(cssVar(name));
}

describe("motion tokens", () => {
  it("match the CSS custom properties in tokens.css", () => {
    expect(cssMs("--dur-fast")).toBe(DUR.fast * 1000);
    expect(cssMs("--dur")).toBe(DUR.base * 1000);
    expect(cssMs("--dur-slow")).toBe(DUR.slow * 1000);
    expect(cssVar("--ease")).toBe(`cubic-bezier(${EASE.join(", ")})`);
  });
});
