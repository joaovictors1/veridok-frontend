import styles from "./section-mark.module.css";

interface SectionMarkProps {
  /** Item number, as in the numbered items of a Veridok report. */
  n: number;
  children: string;
  /** On the night surfaces (lab, request panel). */
  tone?: "dark";
}

/** The item marker of the Veridok report letterhead: a short blue rule, the number, the item name. */
export function SectionMark({ n, children, tone }: SectionMarkProps) {
  return (
    <p className={styles.mark} data-tone={tone}>
      <span className={styles.n}>{String(n).padStart(2, "0")}</span>
      {children}
    </p>
  );
}
