import Link from "next/link";
import styles from "./tab-nav.module.css";

export interface TabItem {
  href: string;
  label: string;
  count?: number;
  active: boolean;
}

export function TabNav({ items, label }: { items: TabItem[]; label: string }) {
  return (
    <nav className={styles.tabs} aria-label={label}>
      {items.map((t) => (
        <Link key={t.href} href={t.href} className={t.active ? styles.active : undefined} aria-current={t.active ? "page" : undefined}>
          {t.label}
          {t.count != null && <span className={styles.count}>{t.count}</span>}
        </Link>
      ))}
    </nav>
  );
}
