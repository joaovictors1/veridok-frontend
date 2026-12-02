/** Pure pointer maths for hover micro-interactions. `rect` is a `DOMRect`-like box in viewport coordinates. */
export interface PointerRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Fraction (0..1) of `size` at which `offset` falls; 0 for an empty box. */
const fraction = (offset: number, size: number) => (size > 0 ? clamp(offset / size, 0, 1) : 0);

/** Pointer position inside the rect as percentages (0..100), clamped. */
export function spotlightPosition(rect: PointerRect, x: number, y: number): { x: number; y: number } {
  return {
    x: fraction(x - rect.left, rect.width) * 100,
    y: fraction(y - rect.top, rect.height) * 100,
  };
}

/** Pixel offset pulling an element toward the pointer, `strength` of the distance from its centre, limited to `max`. */
export function magnetOffset(
  rect: PointerRect,
  x: number,
  y: number,
  strength = 0.25,
  max = 8,
): { x: number; y: number } {
  const dx = (x - (rect.left + rect.width / 2)) * strength;
  const dy = (y - (rect.top + rect.height / 2)) * strength;
  return { x: clamp(dx, -max, max) + 0, y: clamp(dy, -max, max) + 0 };
}

/** Rotation in degrees (up to `maxDeg`) from the pointer's offset from the centre; 0 at the centre. */
export function tiltFromPointer(
  rect: PointerRect,
  x: number,
  y: number,
  maxDeg = 6,
): { rotateX: number; rotateY: number } {
  const nx = fraction(x - rect.left, rect.width) * 2 - 1;
  const ny = fraction(y - rect.top, rect.height) * 2 - 1;
  return { rotateX: ny * maxDeg + 0, rotateY: nx * maxDeg + 0 };
}

/** Horizontal pointer position as a percentage (0..100), clamped. */
export function positionFromPointer(rect: PointerRect, x: number): number {
  return fraction(x - rect.left, rect.width) * 100;
}
