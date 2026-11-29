import type { ReactNode } from "react";
import { EmptyIllustration } from "./empty-illustration";
import styles from "./empty-state.module.css";

interface EmptyStateProps {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <div className={styles.empty}>
      <EmptyIllustration />
      <h1>{title}</h1>
      {children && <p>{children}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
