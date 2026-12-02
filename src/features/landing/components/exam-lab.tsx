"use client";

import { useId, useState } from "react";
import { IMAGES } from "../content";
import { LandingPhoto } from "./landing-photo";
import { Reveal } from "./reveal";
import shared from "./shared.module.css";
import styles from "./exam-lab.module.css";

/** The same signature under ordinary light (A) and raking light (B), compared with a slider. */
export function ExamLab() {
  const uid = useId();
  const [position, setPosition] = useState(50);
  const [zoomed, setZoomed] = useState(false);
  const sliderId = `${uid}-slider`;

  return (
    <section id="exame" className={`${shared.section} ${styles.section}`} aria-labelledby="exam-title">
      <div className={`${shared.container} ${styles.grid}`}>
        <div className={styles.text}>
          <Reveal as="p" className={shared.eyebrow}>
            03 / Exame visual
          </Reveal>
          <h2 id="exam-title" className={shared.title}>
            Um traço sob duas luzes.
          </h2>
          <p className={shared.lead}>
            A luz rasante mostra sulcos de pressão e retomadas do traço que a luz comum esconde. Arraste o controle para
            comparar.
          </p>
          <div className={styles.controls}>
            <label htmlFor={sliderId} className={styles.label}>
              Comparar luz comum e luz rasante
            </label>
            <input
              id={sliderId}
              type="range"
              min={0}
              max={100}
              step={1}
              value={position}
              onChange={(e) => setPosition(Number(e.target.value))}
              aria-valuetext={`Luz rasante visível em ${100 - position}% da imagem`}
              className={styles.range}
            />
            <button
              type="button"
              className={`${shared.btn} ${shared.btnOutline}`}
              aria-pressed={zoomed}
              onClick={() => setZoomed((z) => !z)}
            >
              {zoomed ? "Reduzir o detalhe" : "Ampliar o detalhe"}
            </button>
          </div>
        </div>

        <div className={styles.stage} style={{ ["--pos" as string]: `${position}%` }}>
          <div className={`${styles.layers} ${zoomed ? styles.zoomed : ""}`}>
            <LandingPhoto
              src={IMAGES.examA}
              alt="Assinatura em tinta azul sob luz comum."
              sizes="(min-width: 62rem) 45vw, 100vw"
              className={styles.layer}
            />
            <div className={styles.reveal}>
              <LandingPhoto
                src={IMAGES.examB}
                alt="A mesma assinatura sob luz rasante, com o relevo do traço visível."
                sizes="(min-width: 62rem) 45vw, 100vw"
                className={styles.layer}
              />
            </div>
          </div>
          <span className={styles.divider} aria-hidden="true">
            <span className={styles.handle} />
          </span>
          <span className={`${styles.tag} ${styles.tagA}`} aria-hidden="true">
            Luz comum
          </span>
          <span className={`${styles.tag} ${styles.tagB}`} aria-hidden="true">
            Luz rasante
          </span>
        </div>
      </div>
    </section>
  );
}
