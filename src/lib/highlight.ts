/**
 * Words of a word-highlight statement that are fully inked at a given scroll progress of its section.
 * Inking runs while progress moves through [start, start + span] (the middle of the screen).
 */
export function litWords(progress: number, count: number, start = 0.25, span = 0.35): number {
  const t = Math.min(Math.max((progress - start) / span, 0), 1);
  return Math.round(t * count);
}
