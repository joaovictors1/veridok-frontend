"use client";

import type { CSSProperties, ReactNode } from "react";
import { useInViewOnce } from "./reveal";
import styles from "./reveal-lines.module.css";

type Tag = "h1" | "h2" | "h3";

interface RevealLinesProps {
  as?: Tag;
  id?: string;
  className?: string;
  children: string;
  /** Trailing words rendered inside `<em>` (same reveal, continuing the stagger). */
  emphasis?: string;
}

function words(text: string, offset: number): ReactNode[] {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((word, i) => [
      i > 0 || offset > 0 ? " " : null,
      <span key={`${offset}-${i}`} className={styles.word}>
        <span className={styles.inner} style={{ "--i": offset + i } as CSSProperties}>
          {word}
        </span>
      </span>,
    ]);
}

/**
 * Section headline. The per-word mask is kept in the markup, but it is no longer armed on scroll:
 * the page has one orchestrated reveal (the hero) and section titles are simply there when you arrive.
 */
export function RevealLines({ as = "h2", id, className = "", children, emphasis }: RevealLinesProps) {
  const ref = useInViewOnce<HTMLElement>();

  const Tag = as;
  const lead = children.split(/\s+/).filter(Boolean).length;
  return (
    <Tag ref={ref as never} id={id} className={`${styles.root} ${className}`}>
      {words(children, 0)}
      {emphasis ? (
        <>
          {" "}
          <em>{words(emphasis, lead)}</em>
        </>
      ) : null}
    </Tag>
  );
}
