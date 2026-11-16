"use client";

import { useId, useState } from "react";
import { SIGNATURE_A, SIGNATURE_B } from "../lib/strokes";
import { Reveal } from "./reveal";
import shared from "./shared.module.css";
import styles from "./exam-lab.module.css";

function Layer({ variant }: { variant: "a" | "b" }) {
  const sig = variant === "a" ? SIGNATURE_A : SIGNATURE_B;
  const color = variant === "a" ? "#16224F" : "#1553E8";
  return (
    <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
      <path d={sig.main} strokeWidth="3.4" />
      <path d={sig.flourish} strokeWidth="2" />
      <path d={sig.tail} strokeWidth="2.6" />
    </g>
  );
}

export function ExamLab() {
  const uid = useId().replace(/:/g, "");
  const [position, setPosition] = useState(50);
  const [zoomed, setZoomed] = useState(false);
  const sliderId = `${uid}-slider`;

  // Detail the zoom centres on (the first loop of the stroke)
  const ZOOM_ORIGIN = { x: 130, y: 120 };

  return (
    <section id="exame" className={`${styles.section} ${shared.section}`} aria-labelledby="exam-title">
      <div className={`${shared.container} ${styles.grid}`}>
        <div className={styles.text}>
          <Reveal as="p" className={shared.eyebrow}>
            02 / Exame visual
          </Reveal>
          <Reveal as="h2" index={1} className={shared.title}>
            <span id="exam-title">Um traço. Muitas perguntas.</span>
          </Reveal>
          <Reveal as="p" index={2} className={`${shared.lead} ${styles.lead}`}>
            Forma, ritmo e continuidade são aspectos que podem integrar uma análise. A interpretação depende do
            conjunto do material e das condições de exame.
          </Reveal>
          <Reveal index={3} className={styles.howto}>
            <p>
              Arraste o controle para revelar a peça B sobre a peça A. Use o botão para ampliar um detalhe.
            </p>
          </Reveal>
        </div>

        <Reveal index={1} className={styles.board}>
          <div className={styles.boardHead}>
            <span className={styles.legendA}>Peça ilustrativa A</span>
            <span className={styles.legendB}>Peça ilustrativa B</span>
          </div>

          <div className={styles.stage}>
            <svg
              viewBox="0 0 460 260"
              role="img"
              aria-label={`Comparação visual entre dois traçados fictícios sobrepostos. A camada B está visível em ${position}% da largura.`}
            >
              <defs>
                <clipPath id={`${uid}-reveal`}>
                  <rect x={(460 * position) / 100} y="0" width={460 - (460 * position) / 100} height="260" />
                </clipPath>
                <pattern id={`${uid}-grid`} width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M20 0H0V20" fill="none" stroke="#16224F" strokeOpacity=".07" strokeWidth=".7" />
                </pattern>
              </defs>
              <rect width="460" height="260" fill="#FBFAF6" />
              <rect width="460" height="260" fill={`url(#${uid}-grid)`} />

              <g
                className={styles.zoomGroup}
                style={{
                  transform: zoomed ? "scale(2.3)" : "scale(1)",
                  transformOrigin: `${ZOOM_ORIGIN.x}px ${ZOOM_ORIGIN.y}px`,
                }}
              >
                <g transform="translate(10 30)">
                  <path d="M20 170H420" stroke="#16224F" strokeOpacity=".25" />
                  <Layer variant="a" />
                  <g clipPath={`url(#${uid}-reveal)`} transform="translate(0 0)">
                    <rect x="-10" y="-30" width="460" height="260" fill="#E8EFFD" opacity=".55" />
                    <Layer variant="b" />
                  </g>
                </g>
              </g>

              {/* Slider divider */}
              <line
                x1={(460 * position) / 100}
                x2={(460 * position) / 100}
                y1="0"
                y2="260"
                stroke="#1553E8"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
            </svg>
          </div>

          <div className={styles.controls}>
            <div className={styles.sliderWrap}>
              <label htmlFor={sliderId}>Revelar peça B sobre a peça A</label>
              <input
                id={sliderId}
                type="range"
                min={0}
                max={100}
                step={1}
                value={position}
                onChange={(e) => setPosition(Number(e.target.value))}
                aria-valuetext={`Peça B revelada a partir de ${position}% da largura`}
              />
            </div>
            <button
              type="button"
              className={`${shared.btn} ${shared.btnOutline} ${styles.zoomButton}`}
              aria-pressed={zoomed}
              onClick={() => setZoomed((z) => !z)}
            >
              {zoomed ? "Reduzir detalhe" : "Ampliar detalhe"}
            </button>
          </div>

          <p className={styles.disclaimer}>
            Demonstração visual. Não representa exame, laudo ou conclusão de autenticidade.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
