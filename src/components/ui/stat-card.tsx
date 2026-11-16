import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./stat-card.module.css";

interface StatCardProps {
  value: string | number;
  label: string;
  href?: string;
  highlight?: boolean;
}

export function StatCard({ value, label, href, highlight }: StatCardProps) {
  const content = (
    <>
      <span className={styles.value}>{value}</span>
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
