"use client";

import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useSafeReducedMotion } from "./use-safe-reduced-motion";
import { DUR, EASE } from "./tokens";

/** Short fade + rise when the route changes inside a panel shell. Same markup on server and client. */
export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  const pathname = usePathname();
  const reduce = useSafeReducedMotion();
  return (
    <motion.div
      key={pathname}
      className={className}
      data-motion="enter"
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DUR.base, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
