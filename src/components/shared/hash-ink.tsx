import type { CSSProperties } from "react";
import styles from "./hash-ink.module.css";

interface HashInkProps {
  value: string;
  /**
   * Write the characters in one by one, as if read off the file. Off: the hash is simply there. An ancestor with
   * `data-ink-play` plays it too, for a moment decided outside React (see the case letter).
   */
  play?: boolean;
  /** Wait before the first character, in ms. */
  delay?: number;
  /** Characters per group; 0 keeps the value in one run (e.g. a short "3f2a…9c1e"). */
  group?: number;
  className?: string;
}

/** A hash in the register's voice. Screen readers get the value once; the characters are drawing only. */
export function HashInk({ value, play = false, delay = 0, group = 4, className = "" }: HashInkProps) {
  const groups = group > 0 ? (value.match(new RegExp(`.{1,${group}}`, "g")) ?? []) : [value];
  let index = 0;
  return (
    <span
      className={`${styles.hash} ${play ? styles.play : ""} ${className}`}
      style={{ "--d": `${delay}ms` } as CSSProperties}
    >
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        {groups.map((g, gi) => (
          <span key={gi} className={styles.group}>
            {g.split("").map((ch) => {
              const i = index++;
              return (
                <span key={i} className={styles.ch} style={{ "--i": i } as CSSProperties}>
                  {ch}
                </span>
              );
            })}
          </span>
        ))}
      </span>
    </span>
  );
}
