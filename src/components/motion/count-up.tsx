"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatNumeric, splitNumeric } from "@/lib/numeric";

interface Props {
  value: string | number;
  /** Duration in milliseconds. */
  duration?: number;
}

/**
 * Counts the number inside `value` up from zero on mount, ending on the exact original text.
 * Later changes animate from the number currently shown, so live counters never jump back to zero.
 * Values without a number ("—") and reduced motion render the final text directly.
 */
export function CountUp({ value, duration = 900 }: Props) {
  const reduce = useReducedMotion();
  const parts = useMemo(() => splitNumeric(value), [value]);
  const final = String(value);
  const animated = !reduce && parts.number !== null && parts.number !== 0;
  const [text, setText] = useState(() => formatNumeric(parts, 0));
  const shown = useRef(0);

  useEffect(() => {
    if (parts.number === null) return;
    if (!animated) {
      shown.current = parts.number;
      return;
    }
    const controls = animate(shown.current, parts.number, {
      duration: duration / 1000,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (n) => {
        shown.current = n;
        setText(formatNumeric(parts, n));
      },
      onComplete: () => setText(final),
    });
    return () => controls.stop();
  }, [animated, parts, final, duration]);

  return (
    <span aria-label={final}>
      <span aria-hidden="true">{animated ? text : final}</span>
    </span>
  );
}
