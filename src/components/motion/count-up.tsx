"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { formatNumeric, splitNumeric } from "@/lib/numeric";

interface Props {
  value: string | number;
  /** Duration in milliseconds. */
  duration?: number;
}

/**
 * Counts the number inside `value` up from zero once, ending on the exact original text.
 * Values without a number ("—") and reduced motion render the final text directly.
 */
export function CountUp({ value, duration = 900 }: Props) {
  const reduce = useReducedMotion();
  const parts = useMemo(() => splitNumeric(value), [value]);
  const final = String(value);
  const animated = !reduce && parts.number !== null && parts.number !== 0;
  const [text, setText] = useState(() => formatNumeric(parts, 0));

  useEffect(() => {
    if (!animated || parts.number === null) return;
    const controls = animate(0, parts.number, {
      duration: duration / 1000,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (n) => setText(formatNumeric(parts, n)),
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
