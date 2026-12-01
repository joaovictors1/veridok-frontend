"use client";

import { IMAGES, METHOD_STEPS } from "../content";
import { LandingPhoto } from "./landing-photo";
import { Reveal, useInViewOnce } from "./reveal";
import { RevealLines } from "./reveal-lines";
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
          <RevealLines id="method-title" className={`${shared.title} ${styles.title}`}>
            Do primeiro documento à entrega técnica.
          </RevealLines>
        </header>

        <div className={styles.body}>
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
          <Reveal index={1} className={styles.bench}>
            <LandingPhoto
              src={IMAGES.method}
              alt="Bancada de perícia vista de cima: envelopes lacrados, documentos em fila, lupa, régua de escala e luvas."
              sizes="(min-width: 62rem) 42vw, 100vw"
              position="30% 50%"
              hoverZoom
              className={styles.benchPhoto}
            />
            <span className={styles.benchTag}>Material sob custódia</span>
          </Reveal>
        </div>

        <Reveal as="p" className={styles.note}>
          Escopo, prazo e condições são definidos após a avaliação do material.
        </Reveal>
      </div>
    </section>
  );
}
