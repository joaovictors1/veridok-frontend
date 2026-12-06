import styles from "./skeleton.module.css";

/** A shimmering placeholder block. */
export function Skeleton({ w = "100%", h = "1rem", r = "var(--radius-sm)" }: { w?: string; h?: string; r?: string }) {
  return <span className={styles.block} style={{ width: w, height: h, borderRadius: r }} aria-hidden="true" />;
}

/** The shape of a panel page while it loads: header, indicator cards and a list panel. */
export function PageSkeleton({ label = "Carregando" }: { label?: string }) {
  return (
    <div className={styles.page} role="status" aria-live="polite">
      <span className="sr-only">{label}…</span>
      <Skeleton w="min(26rem, 70%)" h="2.75rem" r="var(--radius-md)" />
      <Skeleton w="min(34rem, 85%)" h="0.9rem" />
      <div className={styles.cards}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={styles.card}>
            <Skeleton w="1.9rem" h="1.9rem" r="var(--radius-button)" />
            <Skeleton w="3.5rem" h="1.9rem" />
            <Skeleton w="70%" h="0.75rem" />
          </div>
        ))}
      </div>
      <div className={styles.panel}>
        <Skeleton w="12rem" h="1.2rem" />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className={styles.row}>
            <Skeleton w="2rem" h="2.4rem" r="var(--radius-xs)" />
            <div className={styles.rowText}>
              <Skeleton w={`${60 - i * 6}%`} h="0.8rem" />
              <Skeleton w="30%" h="0.65rem" />
            </div>
            <Skeleton w="4.5rem" h="1.4rem" r="var(--radius-pill)" />
          </div>
        ))}
      </div>
    </div>
  );
}
