"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

type Tag = "div" | "ul" | "ol" | "section" | "li" | "article" | "header";

const EASE = [0.16, 1, 0.3, 1] as const;

const container = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.06 } },
};

const item = {
  hidden: { opacity: 0, y: 8 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

interface Props {
  as?: Tag;
  className?: string;
  children: ReactNode;
}

/**
 * Cascades its <StaggerItem> children in once, on mount — never on scroll.
 * With reduced motion the content renders in its final state.
 */
export function Stagger({ as = "div", className, children }: Props) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  if (reduce) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  return (
    <Tag className={className} variants={container} initial="hidden" animate="shown">
      {children}
    </Tag>
  );
}

export function StaggerItem({ as = "div", className, children }: Props) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  if (reduce) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  return (
    <Tag className={className} variants={item}>
      {children}
    </Tag>
  );
}
