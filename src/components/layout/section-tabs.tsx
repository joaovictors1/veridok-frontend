"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useSafeReducedMotion } from "@/components/motion/use-safe-reduced-motion";
import { SPRING } from "@/components/motion/tokens";
import styles from "./section-tabs.module.css";

export interface SectionTab {
  href: string;
  label: string;
  active: boolean;
  /** A count that needs attention, e.g. pending requests. */
  count?: number;
  /** What the count is, read after the number by screen readers. Default: "pendentes". */
  countLabel?: string;
  /** Red for work waiting on the team; blue for something waiting on the visitor. */
  tone?: "alert" | "blue";
}

/** The pages of one sidebar section, as tabs above the page; each tab keeps its own address. */
export function SectionTabs({ label, tabs }: { label: string; tabs: SectionTab[] }) {
  const reduce = useSafeReducedMotion();
  return (
    <nav className={styles.tabs} aria-label={label}>
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className={`${styles.tab} ${t.active ? styles.active : ""}`}
          aria-current={t.active ? "page" : undefined}
        >
          {t.active && (
            <motion.span
              className={styles.plate}
              layoutId={reduce ? undefined : "section-tab"}
              transition={SPRING}
              aria-hidden="true"
            />
          )}
          <span className={styles.text}>{t.label}</span>
          {!!t.count && (
            <span
              className={`${styles.count} ${t.tone === "blue" ? styles.countBlue : ""}`}
              aria-label={`${t.count} ${t.countLabel ?? "pendentes"}`}
            >
              {t.count}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
