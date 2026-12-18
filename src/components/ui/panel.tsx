import { useId, type ReactNode } from "react";
import styles from "./panel.module.css";

interface PanelProps {
  title?: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  /** Adds inner padding. Disable for tables/lists that go edge to edge. */
  padded?: boolean;
  className?: string;
}

export function Panel({ title, subtitle, actions, children, padded = true, className = "" }: PanelProps) {
  const titleId = useId();
  return (
    <section className={`${styles.panel} ${className}`} aria-labelledby={title ? titleId : undefined}>
      {(title || actions) && (
        <header className={styles.header}>
          <div className={styles.heading}>
            {title && <h2 id={titleId}>{title}</h2>}
            {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
          </div>
          {actions && <div className={styles.actions}>{actions}</div>}
        </header>
      )}
      <div className={padded ? styles.body : undefined}>{children}</div>
    </section>
  );
}
