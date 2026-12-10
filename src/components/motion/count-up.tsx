"use client";

import { animate } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatNumeric, splitNumeric } from "@/lib/numeric";
import { useFirstVisit } from "./first-visit";
import { useSafeReducedMotion } from "./use-safe-reduced-motion";
import { EASE } from "./tokens";

interface Props {
  value: string | number;
  /** Duration in milliseconds. */
  duration?: number;
}

/**
 * Counts the number inside `value` up from zero on the route's first visit in this tab, ending on the exact
 * original text; coming back to the page shows the final value at once.
 * Later changes animate from the number currently shown, so live counters never jump back to zero.
 * Values without a number ("—") render directly; with reduced motion the count takes no time.
 * Screen readers get the final value as real text; the animated digits are hidden from them.
 */
export function CountUp({ value, duration = 900 }: Props) {
  const reduce = useSafeReducedMotion();
  const first = useFirstVisit();
  const parts = useMemo(() => splitNumeric(value), [value]);
  const final = String(value);
  const animated = parts.number !== null && parts.number !== 0;
  const [text, setText] = useState(() => (first ? formatNumeric(parts, 0) : final));
  const shown = useRef(first ? 0 : (parts.number ?? 0));

  useEffect(() => {
    if (parts.number === null) return;
    if (!animated) {
      shown.current = parts.number;
      return;
    }
    const controls = animate(shown.current, parts.number, {
      duration: reduce ? 0 : duration / 1000,
      ease: EASE,
      onUpdate: (n) => {
        shown.current = n;
        setText(formatNumeric(parts, n));
      },
      onComplete: () => setText(final),
    });
    return () => controls.stop();
  }, [animated, parts, final, duration, reduce]);

  return (
    <span>
      <span className="sr-only">{final}</span>
      <span aria-hidden="true">{animated ? text : final}</span>
    </span>
  );
}
