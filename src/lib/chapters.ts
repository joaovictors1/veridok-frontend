/**
 * Scroll state of a photo-chapters section. The scroll range is split into one segment per chapter;
 * during the first `wipeShare` of its segment, chapter k's photograph is uncovered from its foot
 * upward (wipe 0 → 1). A chapter becomes the active one once its photograph is half uncovered.
 */
export interface ChapterState {
  active: number;
  /** 0..1 per chapter: how much of its photograph is uncovered. The first is always 1. */
  wipes: number[];
}

export function chapterState(progress: number, count: number, wipeShare = 0.45): ChapterState {
  const p = Math.min(Math.max(progress, 0), 1);
  const segment = 1 / count;
  const wipes = Array.from({ length: count }, (_, k) => {
    if (k === 0) return 1;
    const w = (p - k * segment) / (wipeShare * segment);
    return Math.min(Math.max(w, 0), 1);
  });
  let active = 0;
  wipes.forEach((w, k) => {
    if (w >= 0.5 - 1e-9) active = k; // tolerance: scroll fractions are floating-point
  });
  return { active, wipes };
}
