import { describe, expect, it } from "vitest";
import { litWords } from "@/lib/highlight";

describe("litWords", () => {
  it("lights nothing before the window starts", () => {
    expect(litWords(0.1, 10)).toBe(0);
  });

  it("lights words proportionally inside the window", () => {
    expect(litWords(0.25 + 0.35 / 2, 10)).toBe(5);
  });

  it("lights every word after the window ends", () => {
    expect(litWords(0.9, 10)).toBe(10);
  });
});
