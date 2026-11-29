"use client";

import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { litWords } from "@/lib/highlight";
import { IMAGES } from "../content";
import { LandingPhoto } from "./landing-photo";
import shared from "./shared.module.css";
import styles from "./statement.module.css";

const LINE = "Forma, pressão, ritmo e continuidade: a perícia lê cada traço antes de qualquer conclusão.";
const WORDS = LINE.split(" ");
/** The one strong word, inked in the accent colour. */
const STRONG = "traço";

/**
 * Dealt moment "word-highlight": the statement rests at half ink and turns to ink word by word
 * as it crosses the middle of the screen; it runs back on the way up.
 */
export function Statement() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const [lit, setLit] = useState(reduce ? WORDS.length : 0);
  useMotionValueEvent(scrollYProgress, "change", (p) => setLit(litWords(p, WORDS.length)));
  const shown = reduce ? WORDS.length : lit;

  return (
    <section
      ref={ref}
      className={`${shared.section} ${shared.screen}`}
      aria-labelledby="statement-title"
    >
      <div className={`${shared.container} wrap ${shared.split} ${styles.grid}`}>
        <div>
          <p className={styles.heading}>A verdade está nos detalhes</p>
          <h2 id="statement-title" className={styles.line} aria-label={LINE}>
            {WORDS.map((word, i) => (
              <span
                key={i}
                aria-hidden="true"
                className={`${styles.word} ${i < shown ? styles.on : ""} ${word.startsWith(STRONG) ? styles.strong : ""}`}
              >
                {word}{" "}
              </span>
            ))}
          </h2>
        </div>
        <LandingPhoto
          src={IMAGES.stroke}
          alt="Macrofotografia de um traço de caneta azul atravessando as fibras do papel."
          ratio="4/5"
          sizes="(min-width: 62rem) 32vw, 100vw"
          className={styles.photo}
        />
      </div>
    </section>
  );
}
