"use client";

import { METHOD_STEPS } from "../content";
import { Reveal, useInViewOnce } from "./reveal";
import shared from "./shared.module.css";
import styles from "./method.module.css";

export function Method() {
  const listRef = useInViewOnce<HTMLOListElement>();

  return (
    <section id="como-funciona" className={`${styles.section} ${shared.section}`} aria-labelledby="method-title">
      <div className={shared.container}>
        <header className={styles.header}>
          <Reveal as="p" className={`${shared.eyebrow} ${styles.eyebrow}`}>
            04 / Método
          </Reveal>
          <Reveal as="h2" index={1} className={`${shared.title} ${styles.title}`}>
            <span id="method-title">Do primeiro documento à entrega técnica.</span>
          </Reveal>
        </header>

        <ol ref={listRef} className={styles.steps}>
          {METHOD_STEPS.map((step, i) => (
            <li key={step.number} className={styles.step} style={{ ["--i" as string]: i }}>
              <span className={styles.line} aria-hidden="true" />
              <span className={styles.number} aria-hidden="true">
                {step.number}
              </span>
              <h3>
                <span className="sr-only">{step.number} / </span>
                {step.title}
              </h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>

        <Reveal as="p" className={styles.note}>
          Escopo, prazo e condições são definidos após a avaliação do material.
        </Reveal>
      </div>
    </section>
  );
}
