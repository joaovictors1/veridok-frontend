"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Sparkline } from "@/components/charts";
import { CountUp, useSpotlight } from "@/components/motion";
import styles from "./stat-card.module.css";

type StatTone = "blue" | "amber" | "green" | "red";

interface StatCardProps {
  value: string | number;
  label: string;
  href?: string;
  /** Draws attention to the card (pending items, overdue amounts). */
  highlight?: boolean;
  /** Small icon shown in a tinted capsule above the value. */
  icon?: ReactNode;
  tone?: StatTone;
  /** Change against the previous period, e.g. { label: "12%", direction: "down" }. */
  trend?: { label: string; direction: "up" | "down" | "flat" };
  /** Recent values for a small trend line under the number. */
  spark?: number[];
}

export function StatCard({ value, label, href, highlight, icon, tone = "blue", trend, spark }: StatCardProps) {
  const content = (
    <>
      {icon && (
        <span className={`${styles.icon} ${styles[tone]}`} aria-hidden="true">
          {icon}
        </span>
      )}
      <span className={styles.valueRow}>
        <span className={styles.value}>
          <CountUp value={value} />
        </span>
        {trend && (
          <span className={`${styles.trend} ${styles[trend.direction]}`}>
            <span aria-hidden="true">{trend.direction === "up" ? "▲" : trend.direction === "down" ? "▼" : "•"}</span>{" "}
            <span className="sr-only">
              {trend.direction === "up" ? "alta de" : trend.direction === "down" ? "queda de" : ""}
            </span>
            {trend.label}
          </span>
        )}
      </span>
      <span className={styles.label}>{label}</span>
      {spark && spark.length > 1 && <Sparkline values={spark} tone={trend?.direction === "down" ? "red" : "blue"} />}
    </>
  );
  const { ref: spotRef, onPointerMove } = useSpotlight<HTMLAnchorElement>();
  const cls = `${styles.card} ${highlight ? styles.highlight : ""} ${href ? styles.link : ""}`;
  return href ? (
    <Link href={href} className={cls} ref={spotRef} onPointerMove={onPointerMove} data-spotlight="">
      {content}
    </Link>
  ) : (
    <div className={cls}>{content}</div>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className={styles.grid}>{children}</div>;
}
