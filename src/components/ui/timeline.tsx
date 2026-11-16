import type { ReactNode } from "react";
import styles from "./timeline.module.css";

export interface TimelineItem {
  when: string;
  content: ReactNode;
}

export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ul className={styles.list}>
      {items.map((item, i) => (
        <li key={`${item.when}-${i}`}>
          <span className={styles.when}>{item.when}</span>
          <span>{item.content}</span>
        </li>
      ))}
    </ul>
  );
}
