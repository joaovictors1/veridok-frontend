"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { useFirstVisit } from "./first-visit";
import { useSafeReducedMotion } from "./use-safe-reduced-motion";
import { EASE } from "./tokens";

type Tag = "div" | "ul" | "ol" | "section" | "li" | "article" | "header";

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
 * Cascades its <StaggerItem> children in once, on the route's first visit in this tab — never on scroll,
 * never again when the visitor comes back to the page.
 * The same element renders on the server and the client (no hydration mismatch); with reduced motion
 * the items start in their final state, and the CSS guard on [data-motion="enter"] shows them even
 * before hydration.
 */
export function Stagger({ as = "div", className, children }: Props) {
  const reduce = useSafeReducedMotion();
  const first = useFirstVisit();
  const Tag = motion[as];
  return (
    <Tag className={className} variants={container} initial={reduce || !first ? false : "hidden"} animate="shown">
      {children}
    </Tag>
  );
}

export function StaggerItem({ as = "div", className, children }: Props) {
  const Tag = motion[as];
  return (
    <Tag className={className} variants={item} data-motion="enter">
      {children}
    </Tag>
  );
}
