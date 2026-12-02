"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import { positionFromPointer } from "@/lib/pointer";
import { IMAGES } from "../content";
import { LandingPhoto } from "./landing-photo";
import { RevealLines } from "./reveal-lines";
import { Reveal } from "./reveal";
import shared from "./shared.module.css";
import styles from "./exam-lab.module.css";

const valueText = (pos: number) => `Luz rasante visível em ${100 - pos}% da imagem`;

/** The same signature under ordinary light (A) and raking light (B), compared with a slider. */
export function ExamLab() {
  const uid = useId();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rangeRef = useRef<HTMLInputElement | null>(null);
  const dragging = useRef(false);
  const [zoomed, setZoomed] = useState(false);
  const sliderId = `${uid}-slider`;

  /** Moves the divider without React state: updates the stage variable and keeps the range input in sync. */
  const setPosition = (value: number) => {
    const pos = Math.round(value);
    stageRef.current?.style.setProperty("--pos", `${pos}%`);
    const range = rangeRef.current;
    if (range) {
      range.value = String(pos);
      range.setAttribute("aria-valuetext", valueText(pos));
    }
  };
  const moveTo = (e: PointerEvent<HTMLDivElement>) => {
    if (stageRef.current) setPosition(positionFromPointer(stageRef.current.getBoundingClientRect(), e.clientX));
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    moveTo(e);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) moveTo(e);
  };
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <section id="exame" className={`${shared.section} ${styles.section}`} aria-labelledby="exam-title">
      <div className={`${shared.container} ${styles.grid}`}>
        <div className={styles.text}>
          <Reveal as="p" className={shared.eyebrow}>
            03 / Exame visual
          </Reveal>
          <RevealLines id="exam-title" className={shared.title}>
            Um traço sob duas luzes.
          </RevealLines>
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
              ref={rangeRef}
              defaultValue={50}
              onChange={(e) => setPosition(Number(e.target.value))}
              aria-valuetext={valueText(50)}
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

        <div
          ref={stageRef}
          className={styles.stage}
          style={{ ["--pos" as string]: "50%" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onLostPointerCapture={() => {
            dragging.current = false;
          }}
        >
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
