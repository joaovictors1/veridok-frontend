import { describe, expect, it } from "vitest";
import { rowsRevealed } from "@/lib/scan";

describe("rowsRevealed", () => {
  it("reveals the first row immediately", () => {
    expect(rowsRevealed(0, 10, 80)).toBe(1);
  });

  it("reveals one more row every step", () => {
    expect(rowsRevealed(80, 10, 80)).toBe(2);
    expect(rowsRevealed(239, 10, 80)).toBe(3);
  });

  it("never exceeds the number of rows", () => {
    expect(rowsRevealed(100_000, 10, 80)).toBe(10);
  });

  it("reveals nothing when there are no rows", () => {
    expect(rowsRevealed(500, 0, 80)).toBe(0);
  });

  it("reveals everything at once with a zero step (reduced motion)", () => {
    expect(rowsRevealed(0, 53, 0)).toBe(53);
  });
});
