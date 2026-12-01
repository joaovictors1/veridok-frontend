"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import type { PointerEvent, ReactNode } from "react";
import { magnetOffset } from "@/lib/pointer";
import { useFinePointer } from "./fine-pointer";
import { SPRING_SOFT } from "./tokens";
import { useSafeReducedMotion } from "./use-safe-reduced-motion";

interface MagneticProps {
  children: ReactNode;
  /** Fraction of the pointer's distance from the centre the child follows. */
  strength?: number;
  /** Maximum displacement in px. */
  max?: number;
}

/** Nudges its child toward the pointer. Inert without a fine pointer or with reduced motion. */
export function Magnetic({ children, strength = 0.25, max = 8 }: MagneticProps) {
  const fine = useFinePointer();
  const reduced = useSafeReducedMotion();
  const active = fine && !reduced;
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, SPRING_SOFT);
  const sy = useSpring(y, SPRING_SOFT);

  const move = (e: PointerEvent<HTMLSpanElement>) => {
    if (!active) return;
    const o = magnetOffset(e.currentTarget.getBoundingClientRect(), e.clientX, e.clientY, strength, max);
    x.set(o.x);
    y.set(o.y);
  };
  const leave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span style={{ display: "inline-block", x: sx, y: sy }} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </motion.span>
  );
}
