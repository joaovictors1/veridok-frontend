/**
 * How many rows of an integrity scan are revealed after `elapsedMs`, one row every `stepMs`.
 * A step of 0 (reduced motion) reveals every row at once.
 */
export function rowsRevealed(elapsedMs: number, total: number, stepMs: number): number {
  if (total <= 0) return 0;
  if (stepMs <= 0) return total;
  return Math.min(total, Math.floor(Math.max(elapsedMs, 0) / stepMs) + 1);
}
