import styles from "./empty-illustration.module.css";

/** A sheet under a magnifier, drawn as pen strokes: the panels' "nothing here yet" picture. */
export function EmptyIllustration({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <svg className={`${styles.art} ${styles[size]}`} viewBox="0 0 160 120" aria-hidden="true">
      <rect x="28" y="12" width="74" height="96" rx="6" className={styles.sheet} />
      <path d="M40 30h40M40 40h50M40 50h46M40 60h30" className={styles.lines} />
      <path d="M44 86c8-12 14-12 16-2s8 8 14-4 10-6 14 2" className={styles.sig} />
      <circle cx="104" cy="66" r="20" className={styles.lens} />
      <path d="M118 80l18 18" className={styles.handle} />
      <circle cx="104" cy="66" r="27" className={styles.halo} />
    </svg>
  );
}
