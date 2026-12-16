import { describe, expect, it } from "vitest";
import { SIGNATURE } from "../../data/signature";
import { inkDuration, smoothStrokes, writingProgress } from "../signature-ink";

describe("smoothStrokes", () => {
  it("keeps each stroke's start and end, with time moving forward", () => {
    const smooth = smoothStrokes(SIGNATURE);
    expect(smooth).toHaveLength(SIGNATURE.length);
    smooth.forEach((s, i) => {
      expect(s[0]).toEqual(SIGNATURE[i][0]);
      expect(s[s.length - 1]).toEqual(SIGNATURE[i][SIGNATURE[i].length - 1]);
      for (let k = 1; k < s.length; k++) expect(s[k][2]).toBeGreaterThanOrEqual(s[k - 1][2]);
    });
  });
});

describe("inkDuration", () => {
  it("is when the last stroke ends", () => {
    expect(
      inkDuration([
        [
          [0, 0, 0],
          [1, 1, 40],
        ],
        [
          [0, 0, 60],
          [1, 1, 90],
        ],
      ]),
    ).toBe(90);
    expect(inkDuration([])).toBe(0);
  });
});

describe("writingProgress", () => {
  it("starts as the sheet enters from below and ends before the top third", () => {
    expect(writingProgress(1000, 800)).toBe(0);
    expect(writingProgress(800 * 0.92, 800)).toBe(0);
    expect(writingProgress(800 * 0.3, 800)).toBeCloseTo(1);
    expect(writingProgress(-200, 800)).toBe(1);
  });
});
