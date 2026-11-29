import { describe, expect, it } from "vitest";
import { chapterState } from "@/lib/chapters";

describe("chapterState", () => {
  it("shows the first chapter fully at the start", () => {
    expect(chapterState(0, 4)).toEqual({ active: 0, wipes: [1, 0, 0, 0] });
  });

  it("wipes the next photograph in during the first part of its segment", () => {
    const s = chapterState(0.25 + 0.05, 4, 0.4);
    expect(s.wipes[1]).toBeCloseTo(0.5);
    expect(s.active).toBe(1);
  });

  it("keeps the previous chapter active until its successor is half uncovered", () => {
    const s = chapterState(0.25 + 0.02, 4, 0.4);
    expect(s.wipes[1]).toBeCloseTo(0.2);
    expect(s.active).toBe(0);
  });

  it("ends with every photograph uncovered and the last chapter active", () => {
    expect(chapterState(1, 4)).toEqual({ active: 3, wipes: [1, 1, 1, 1] });
  });

  it("clamps progress outside 0..1", () => {
    expect(chapterState(-0.3, 3).active).toBe(0);
    expect(chapterState(1.7, 3).active).toBe(2);
  });
});
