"use client";

import { useSafeReducedMotion } from "@/components/motion/use-safe-reduced-motion";
import { motion } from "motion/react";
import Link from "next/link";
import { useId } from "react";
import styles from "./tab-nav.module.css";

export interface TabItem {
  href: string;
  label: string;
  count?: number;
  active: boolean;
}

export function TabNav({ items, label }: { items: TabItem[]; label: string }) {
  const reduce = useSafeReducedMotion();
  const indicatorId = useId();
  return (
    <nav className={styles.tabs} aria-label={label}>
      {items.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className={t.active ? styles.active : undefined}
          aria-current={t.active ? "page" : undefined}
        >
          {t.label}
          {t.count != null && <span className={styles.count}>{t.count}</span>}
          {t.active && (
            <motion.span
              className={styles.indicator}
              layoutId={reduce ? undefined : `tab-indicator-${indicatorId}`}
              transition={{ type: "spring", stiffness: 480, damping: 38 }}
              aria-hidden="true"
            />
          )}
        </Link>
      ))}
    </nav>
  );
}
