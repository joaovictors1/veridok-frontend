import { describe, expect, it } from "vitest";
import { pageLines } from "@/lib/page-lines";

describe("pageLines", () => {
  it("is the same page for the same file", () => {
    expect(pageLines("contrato.pdf", 12)).toEqual(pageLines("contrato.pdf", 12));
  });

  it("gives different files different pages", () => {
    expect(pageLines("a.pdf", 12)).not.toEqual(pageLines("b.pdf", 12));
  });

  it("keeps every line between 35% and 100% of the width", () => {
    const lines = pageLines("procuracao_1996.pdf", 30);
    expect(lines).toHaveLength(30);
    for (const w of lines) {
      expect(w).toBeGreaterThanOrEqual(0.35);
      expect(w).toBeLessThanOrEqual(1);
    }
  });
});
