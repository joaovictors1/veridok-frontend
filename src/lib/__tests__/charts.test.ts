import { describe, expect, it } from "vitest";
import { barRects, dailyCounts, linePath, monthKeys, ringDash, sumByMonth, weeklyCounts } from "@/lib/charts";

const pts = (d: string) =>
  [...d.matchAll(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)].map((m) => [Number(m[1]), Number(m[2])]);

describe("linePath", () => {
  it("spans the full width, the maximum on top and the minimum at the bottom", () => {
    const p = pts(linePath([1, 5, 3], 100, 40, 2));
    expect(p[0][0]).toBe(0);
    expect(p[p.length - 1][0]).toBe(100);
    expect(p[1][1]).toBe(2);
    expect(p[0][1]).toBe(38);
  });

  it("draws a flat line through the middle when every value is equal", () => {
    expect(pts(linePath([4, 4, 4], 100, 40)).every(([, y]) => y === 20)).toBe(true);
  });

  it("returns an empty path with no values, and a flat line with one", () => {
    expect(linePath([], 100, 40)).toBe("");
    expect(pts(linePath([7], 100, 40))).toEqual([
      [0, 20],
      [100, 20],
    ]);
  });
});

describe("barRects", () => {
  it("gives equal widths and the tallest bar the full height", () => {
    const r = barRects([2, 4, 0], 120, 60, 6);
    expect(new Set(r.map((b) => b.width)).size).toBe(1);
    expect(r[1].height).toBe(60);
    expect(r[1].y).toBe(0);
    expect(r[2].height).toBe(0);
  });
});

describe("ringDash", () => {
  it("fills the share of the circumference, clamped to 0..1", () => {
    const [fill, c] = ringDash(52, 53, 26);
    expect(c).toBeCloseTo(2 * Math.PI * 26);
    expect(fill).toBeCloseTo((52 / 53) * c);
    expect(ringDash(5, 0, 10)[0]).toBe(0);
    expect(ringDash(9, 3, 10)[0]).toBeCloseTo(2 * Math.PI * 10);
  });
});

describe("dailyCounts", () => {
  it("counts events per day for the days ending today, oldest first", () => {
    const counts = dailyCounts(
      ["2026-11-13T08:00:00", "2026-11-13T09:00:00", "2026-11-12T17:00:00", "2026-10-01T10:00:00"],
      "2026-11-13",
      3,
    );
    expect(counts).toEqual([0, 1, 2]);
  });
});

describe("monthKeys / sumByMonth / weeklyCounts", () => {
  it("lists the months ending on today's month, across a year boundary", () => {
    expect(monthKeys("2026-02-10", 4)).toEqual(["2025-11", "2025-12", "2026-01", "2026-02"]);
  });

  it("sums amounts per month and ignores other months", () => {
    const rows = [
      { date: "2026-10-03", amount: 450 },
      { date: "2026-10-20", amount: 850 },
      { date: "2026-11-01", amount: 300 },
      { date: "2026-01-01", amount: 999 },
    ];
    expect(sumByMonth(rows, ["2026-10", "2026-11"])).toEqual([1300, 300]);
  });

  it("counts dates per 7-day week ending today, oldest week first", () => {
    expect(weeklyCounts(["2026-11-13", "2026-11-07", "2026-11-06", "2026-10-01"], "2026-11-13", 2)).toEqual([1, 2]);
  });
});
