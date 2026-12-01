export type HeaderMode = "top" | "hidden" | "visible";

const JITTER = 4;

/** Header state (never hidden under reduced motion) from the scroll direction: pinned at the top, hidden going down, back when going up. */
export function headerMode(prev: HeaderMode, prevY: number, y: number, threshold = 80, reduce = false): HeaderMode {
  if (y < threshold) return "top";
  if (reduce) return "visible";
  const delta = y - prevY;
  if (delta > JITTER) return "hidden";
  if (delta < -JITTER) return "visible";
  return prev === "top" ? "visible" : prev;
}

/** The last section whose top has reached the offset line at scroll position `y`. */
export function pickActiveSection(sections: { id: string; top: number }[], y: number, offset = 120): string | null {
  let active: string | null = null;
  for (const s of sections) {
    if (s.top - offset <= y) active = s.id;
  }
  return active;
}
