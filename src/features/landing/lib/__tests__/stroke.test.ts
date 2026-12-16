import { describe, expect, it } from "vitest";
import { analyze, describeSlant, exampleWriting, formatSeconds, speedProfile, type Stroke, type Writing } from "../stroke";

/** A straight line from a to b, at a steady pace, starting at t0. */
function line(a: [number, number], b: [number, number], t0: number, ms: number, steps = 20, p = 0.5): Stroke {
  return Array.from({ length: steps + 1 }, (_, i) => ({
    x: a[0] + ((b[0] - a[0]) * i) / steps,
    y: a[1] + ((b[1] - a[1]) * i) / steps,
    t: t0 + (ms * i) / steps,
    p,
  }));
}

const box = { width: 1000, height: 400, pressure: false };

describe("analyze", () => {
  it("counts pen lifts and measures the total time", () => {
    const w: Writing = { ...box, strokes: [line([0, 0], [300, 0], 0, 400), line([400, 0], [700, 0], 600, 400)] };
    const r = analyze(w);
    expect(r.penLifts).toBe(1);
    expect(r.durationMs).toBe(1000);
  });

  it("finds a hesitation when the pen stops on the paper", () => {
    const go = line([0, 0], [300, 0], 0, 400);
    const stay = Array.from({ length: 6 }, (_, i) => ({ x: 300, y: 0, t: 400 + (i + 1) * 50, p: 0.5 }));
    const on = line([300, 0], [600, 0], 700, 400).slice(1);
    const r = analyze({ ...box, strokes: [[...go, ...stay, ...on]] });
    expect(r.hesitations).toBe(1);
    expect(r.penLifts).toBe(0);
  });

  it("reads a right lean from strokes whose tops sit to the right", () => {
    const strokes = [0, 1, 2, 3].map((i) => line([100 + i * 120 + 60, 50], [100 + i * 120, 350], i * 500, 300));
    const r = analyze({ ...box, strokes });
    expect(r.slant).toBeGreaterThan(5);
    expect(describeSlant(r.slant)).toMatch(/^À direita/);
  });

  it("reports pressure only when a pen measured it", () => {
    const strokes = [line([0, 0], [300, 300], 0, 400, 20, 0.3), line([0, 300], [300, 0], 600, 400, 20, 0.7)];
    expect(analyze({ ...box, strokes }).pressure).toBeNull();
    expect(analyze({ ...box, strokes, pressure: true }).pressure).toBe(0.5);
  });

  it("calls a steady hand constant", () => {
    expect(analyze({ ...box, strokes: [line([0, 0], [900, 0], 0, 1000)] }).rhythm).toBe("constante");
  });
});

describe("example and helpers", () => {
  it("the fictitious example is fluent: one lift, no hesitations", () => {
    const r = analyze(exampleWriting());
    expect(r.penLifts).toBe(1);
    expect(r.hesitations).toBe(0);
    expect(r.durationMs).toBeGreaterThan(1500);
  });

  it("the speed profile drops to zero while the pen is lifted", () => {
    const w: Writing = { ...box, strokes: [line([0, 0], [300, 0], 0, 400), line([400, 0], [700, 0], 1600, 400)] };
    const profile = speedProfile(w, 20);
    expect(Math.max(...profile)).toBe(1);
    expect(profile[10]).toBe(0);
  });

  it("formats seconds in Portuguese", () => {
    expect(formatSeconds(2840)).toBe("2,8 s");
  });
});
