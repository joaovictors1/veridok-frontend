"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSafeReducedMotion } from "@/components/motion";
import { EBOOK } from "../content";
import styles from "./flip-book.module.css";

const PAGE = (n: number) => `/images/landing/ebook/p${n}.webp`;
/** Each leaf is one sheet: front (right-hand page) and back (left-hand page once turned). Pages 1–9 of the PDF. */
const LEAVES: ReadonlyArray<readonly [string, string]> = [
  [EBOOK.cover, PAGE(2)],
  [PAGE(3), PAGE(4)],
  [PAGE(5), PAGE(6)],
  [PAGE(7), PAGE(8)],
];
/** The page left showing on the right when the book rests open: Lição 01. */
const REST_PAGE = PAGE(9);
const STEP_MS = 650;

/**
 * The e-book opens and leafs through its first pages when it scrolls into view, then rests open on
 * Parte I / Lição 01. Clicking closes it or leafs through it again. With reduced motion it opens without turning.
 */
export function FlipBook() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const reduce = useSafeReducedMotion();
  const [turned, setTurned] = useState(0);
  const open = turned > 0;

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  /** Turns the leaves one by one towards `target`, forwards or backwards. */
  const runTo = useCallback(
    (from: number, target: number) => {
      clear();
      if (reduce) {
        setTurned(target);
        return;
      }
      const dir = target > from ? 1 : -1;
      for (let k = 1; k <= Math.abs(target - from); k++) {
        timers.current.push(window.setTimeout(() => setTurned(from + dir * k), 250 + (k - 1) * STEP_MS));
      }
    },
    [reduce],
  );

  // Leaf through once, the first time the book is properly in view.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        runTo(0, LEAVES.length);
      },
      { threshold: 0.55 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clear();
    };
  }, [runTo]);

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        type="button"
        className={styles.book}
        data-open={open ? "" : undefined}
        onClick={() => runTo(turned, open ? 0 : LEAVES.length)}
        aria-label={open ? "Fechar o e-book" : "Folhear as primeiras páginas do e-book"}
      >
        <span className={styles.rest} aria-hidden="true">
          <Image src={REST_PAGE} alt="" fill sizes="(min-width: 56rem) 18rem, 45vw" className={styles.img} />
        </span>
        {LEAVES.map(([front, back], i) => {
          const isTurned = turned > i;
          return (
            <span
              key={front}
              className={styles.leaf}
              data-turned={isTurned ? "" : undefined}
              // Unturned sheets stack first-on-top; turned sheets stack last-turned-on-top.
              style={{ zIndex: isTurned ? i + 1 : LEAVES.length * 2 - i }}
              aria-hidden="true"
            >
              <span className={`${styles.face} ${styles.front}`}>
                <Image
                  src={front}
                  alt=""
                  fill
                  sizes="(min-width: 56rem) 18rem, 45vw"
                  className={styles.img}
                  priority={i === 0}
                />
              </span>
              <span className={`${styles.face} ${styles.back}`}>
                <Image src={back} alt="" fill sizes="(min-width: 56rem) 18rem, 45vw" className={styles.img} />
              </span>
            </span>
          );
        })}
      </button>
      <p className={styles.hint} aria-hidden="true">
        {open ? "Clique no livro para fechar" : "Clique no livro para folhear"}
      </p>
    </div>
  );
}
