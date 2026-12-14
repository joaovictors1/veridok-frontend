/** Index of the step with the greatest intersection ratio; ties go to the earlier step; nothing visible keeps `previous`. */
export function pickActiveStep(ratios: readonly number[], previous: number): number {
  let best = -1;
  let bestRatio = 0;
  ratios.forEach((ratio, i) => {
    if (ratio > bestRatio) {
      best = i;
      bestRatio = ratio;
    }
  });
  return best === -1 ? previous : best;
}
