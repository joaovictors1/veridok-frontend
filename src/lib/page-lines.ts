import { fakeHash } from "./hash";

/**
 * Widths (0.35..1 of the text column) for the text lines of a document preview. Deterministic per
 * file name, so each file always shows the same page and different files look different.
 */
export function pageLines(seed: string, count: number): number[] {
  const hex = fakeHash(seed).repeat(Math.ceil((count * 2) / 64) + 1);
  return Array.from({ length: count }, (_, i) => {
    const n = parseInt(hex.slice(i * 2, i * 2 + 2), 16) / 255;
    // Every fourth or fifth line ends a paragraph and is shorter.
    const paragraphEnd = (i + 1) % (4 + (parseInt(hex[i], 16) % 2)) === 0;
    const w = paragraphEnd ? 0.35 + n * 0.3 : 0.82 + n * 0.18;
    return Math.round(Math.min(Math.max(w, 0.35), 1) * 100) / 100;
  });
}
