import Link from "next/link";
import type { ReactNode } from "react";
import { CountUp } from "@/components/motion";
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
}

export function StatCard({ value, label, href, highlight, icon, tone = "blue" }: StatCardProps) {
  const content = (
    <>
      {icon && (
        <span className={`${styles.icon} ${styles[tone]}`} aria-hidden="true">
          {icon}
        </span>
      )}
      <span className={styles.value}>
        <CountUp value={value} />
      </span>
      <span className={styles.label}>{label}</span>
    </>
  );
  const cls = `${styles.card} ${highlight ? styles.highlight : ""} ${href ? styles.link : ""}`;
  return href ? (
    <Link href={href} className={cls}>
      {content}
    </Link>
  ) : (
    <div className={cls}>{content}</div>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className={styles.grid}>{children}</div>;
}
