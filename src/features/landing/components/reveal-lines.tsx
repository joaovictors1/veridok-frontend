"use client";

import { useEffect, type CSSProperties, type ReactNode } from "react";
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
 * Headline whose words rise out of a mask, 40ms apart, when it scrolls into view.
 * The text stays one readable string; the effect is armed by JS only for headlines below the fold,
 * so without JS (or under reduced motion) every word is simply visible.
 */
export function RevealLines({ as = "h2", id, className = "", children, emphasis }: RevealLinesProps) {
  const ref = useInViewOnce<HTMLElement>();

  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    el.dataset.revealLines = "armed";
  }, [ref]);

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
