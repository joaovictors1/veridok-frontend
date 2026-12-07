"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useRef, type PointerEvent } from "react";
import { useFinePointer, useSafeReducedMotion } from "@/components/motion";
import { SPRING_SOFT } from "@/components/motion/tokens";
import { tiltFromPointer } from "@/lib/pointer";
import { HeroProof } from "./hero-proof";
import styles from "./hero-lamina.module.css";

/** Pointer-tilt wrapper (fine pointers, motion allowed) around the hero's product composition. */
export function HeroLamina({ plate }: { plate?: string }) {
  const fine = useFinePointer();
  const reduce = useSafeReducedMotion();
  const active = fine && !reduce;
  const ref = useRef<HTMLDivElement | null>(null);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, SPRING_SOFT);
  const rotateY = useSpring(tiltY, SPRING_SOFT);

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!active || !ref.current) return;
    const t = tiltFromPointer(ref.current.getBoundingClientRect(), e.clientX, e.clientY, 6);
    // tiltFromPointer's rotateX already leans the near edge toward the viewer; rotateY is mirrored to match.
    tiltX.set(t.rotateX);
    tiltY.set(-t.rotateY);
  };
  const onPointerLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={styles.lamina}
      style={active ? { rotateX, rotateY, transformPerspective: 1100 } : undefined}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <HeroProof plate={plate} />
    </motion.div>
  );
}
