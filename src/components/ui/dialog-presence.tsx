"use client";

import { AnimatePresence } from "motion/react";
import type { ReactNode } from "react";

/** Keeps a dialog mounted while its exit animation plays. Children need a stable `key`. */
export function DialogPresence({ children }: { children: ReactNode }) {
  return <AnimatePresence>{children}</AnimatePresence>;
}
