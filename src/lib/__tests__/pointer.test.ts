import { describe, expect, it } from "vitest";
import { magnetOffset, positionFromPointer, spotlightPosition, tiltFromPointer } from "../pointer";

const rect = { left: 0, top: 0, width: 200, height: 100 };

describe("pointer helpers", () => {
  it("maps the pointer to a clamped percentage inside the rect", () => {
    expect(spotlightPosition(rect, 50, 25)).toEqual({ x: 25, y: 25 });
    expect(spotlightPosition(rect, -10, 500)).toEqual({ x: 0, y: 100 });
  });

  it("offsets toward the pointer, limited to max", () => {
    expect(magnetOffset(rect, 200, 50, 0.25, 8)).toEqual({ x: 8, y: 0 });
    expect(magnetOffset(rect, 110, 50, 0.25, 8)).toEqual({ x: 2.5, y: 0 });
  });

  it("tilts from the centre", () => {
    expect(tiltFromPointer(rect, 100, 50)).toEqual({ rotateX: 0, rotateY: 0 });
    expect(tiltFromPointer(rect, 200, 0).rotateY).toBe(6);
    expect(tiltFromPointer(rect, 200, 0).rotateX).toBe(-6);
  });

  it("maps x to a clamped percentage", () => {
    expect(positionFromPointer(rect, 250)).toBe(100);
    expect(positionFromPointer(rect, 50)).toBe(25);
    expect(positionFromPointer(rect, -5)).toBe(0);
  });

  it("handles zero-sized rects", () => {
    expect(spotlightPosition({ left: 0, top: 0, width: 0, height: 0 }, 5, 5)).toEqual({ x: 0, y: 0 });
  });
});
