"use client";

import { ArrowRight } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Magnetic, useSafeReducedMotion } from "@/components/motion";
import type { RequestedService } from "../content";
import { AreaConstellation } from "./area-constellation";
import shared from "./shared.module.css";
import styles from "./hero.module.css";

export function Hero({ onSelect }: { onSelect: (service: RequestedService) => void }) {
  const hostRef = useRef<HTMLElement | null>(null);
  const reduce = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({ target: hostRef, offset: ["start start", "end start"] });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  return (
    <div className={styles.frame}>
      <section ref={hostRef} className={styles.panel} aria-labelledby="hero-title">
        <span className={styles.grain} aria-hidden="true" />
        <div className={`${shared.container} ${styles.grid}`}>
          <div className={styles.text}>
            <p className={`${styles.eyebrow} ${styles.fade}`} style={{ animationDelay: "50ms" }}>
              Central de perícias
            </p>
            <h1 id="hero-title" className={styles.title}>
              <span className={styles.line}>
                <span style={{ animationDelay: "100ms" }}>A verdade está</span>
              </span>
              <span className={styles.line}>
                <span style={{ animationDelay: "200ms" }}>
                  nos <em>detalhes.</em>
                </span>
              </span>
            </h1>
            <p className={`${styles.lead} ${styles.fade}`} style={{ animationDelay: "450ms" }}>
              Cálculos trabalhistas, grafotecnia, documentoscopia, papiloscopia, perícia ambiental e contábil em um só
              lugar, com peritos responsáveis por área e cada caso acompanhado do envio ao laudo.
            </p>
            <div className={`${styles.ctas} ${styles.fade}`} style={{ animationDelay: "600ms" }}>
              <Magnetic>
                <a href="#solicitar" className={`${shared.btn} ${shared.btnPrimary}`}>
                  Solicitar análise{" "}
                  <span className={shared.arrow} aria-hidden="true">
                    <ArrowRight size={16} />
                  </span>
                </a>
              </Magnetic>
              <Magnetic>
                <a href="#areas" className={`${shared.btn} ${shared.btnGhostLight}`}>
                  Ver todas as áreas
                </a>
              </Magnetic>
            </div>
          </div>

          <div className={styles.figure}>
            <motion.div className={styles.parallax} style={{ y: reduce ? 0 : parallaxY }}>
              <AreaConstellation onSelect={onSelect} />
            </motion.div>
          </div>
        </div>

        <div className={`${shared.container} ${styles.footer}`}>
          <p>Escolha a área. Envie o material. Acompanhe o caso.</p>
          <a href="#manifesto" className={styles.scroll} aria-label="Rolar para o próximo conteúdo">
            <span>Rolar</span>
            <i aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
