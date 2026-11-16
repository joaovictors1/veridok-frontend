import type { ReactNode } from "react";
import styles from "./field.module.css";

export function Field({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <div className={styles.field}>
      <dt>{label}</dt>
      <dd>{children || "—"}</dd>
    </div>
  );
}

export function FieldGrid({ children }: { children: ReactNode }) {
  return <dl className={styles.grid}>{children}</dl>;
}
