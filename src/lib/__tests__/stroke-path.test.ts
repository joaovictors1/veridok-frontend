import { describe, expect, it } from "vitest";
import { buildStrokePath } from "@/lib/stroke-path";

const base = { steps: 7, width: 600, height: 48 };

describe("buildStrokePath", () => {
  it("spaces the stage centres evenly with half-cell margins", () => {
    const { xs } = buildStrokePath({ ...base, reached: 5 });
    expect(xs).toHaveLength(7);
    expect(xs[0]).toBeCloseTo(600 / 14);
    expect(xs[6]).toBeCloseTo(600 - 600 / 14);
  });

  it("ends the drawn stroke on the current stage and leaves the rest to do", () => {
    const r = buildStrokePath({ ...base, reached: 5 });
    expect(r.done.startsWith("M")).toBe(true);
    expect(r.todo).not.toBe("");
    expect(r.point?.x).toBeCloseTo(r.xs[4]);
  });

  it("draws everything and shows no current point when all stages are reached", () => {
    const r = buildStrokePath({ ...base, reached: 7 });
    expect(r.todo).toBe("");
    expect(r.point).toBeNull();
  });

  it("has only a start point (no curve) on the first stage", () => {
    const r = buildStrokePath({ ...base, reached: 1 });
    expect(r.done).not.toContain("C");
    expect(r.point?.x).toBeCloseTo(r.xs[0]);
  });

  it("draws nothing when no stage is reached", () => {
    const r = buildStrokePath({ ...base, reached: 0 });
    expect(r.done).toBe("");
    expect(r.point).toBeNull();
  });

  it("returns the y of every stage centre, matching the current point", () => {
    const r = buildStrokePath({ ...base, reached: 5, seed: 2 });
    expect(r.ys).toHaveLength(7);
    expect(r.ys[4]).toBeCloseTo(r.point!.y);
  });

  it("stays inside the box and is deterministic", () => {
    const a = buildStrokePath({ ...base, reached: 4, seed: 3 });
    const b = buildStrokePath({ ...base, reached: 4, seed: 3 });
    expect(a).toEqual(b);
    const ys = [...(a.done + a.todo).matchAll(/-?\d+(?:\.\d+)?/g)].map(Number).filter((_, i) => i % 2 === 1);
    for (const y of ys) {
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(48);
    }
  });
});
