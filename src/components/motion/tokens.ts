/** Shared motion tokens. Keep in sync with `--ease` and `--dur*` in src/styles/tokens.css (enforced by a test). */
export const EASE = [0.16, 1, 0.3, 1] as const;

/** Durations in seconds. */
export const DUR = { fast: 0.16, base: 0.32, slow: 0.7 } as const;

/** Default spring. */
export const SPRING = { type: "spring", stiffness: 420, damping: 34 } as const;

/** Softer spring for larger, calmer movements. */
export const SPRING_SOFT = { type: "spring", stiffness: 180, damping: 22, mass: 0.6 } as const;
