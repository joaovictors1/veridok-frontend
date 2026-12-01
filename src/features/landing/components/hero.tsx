"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { CountUp, Magnetic, useSafeReducedMotion } from "@/components/motion";
import { HeroLamina } from "./hero-lamina";
import shared from "./shared.module.css";
import styles from "./hero.module.css";

export function Hero() {
  const hostRef = useRef<HTMLElement | null>(null);
  const reduce = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({ target: hostRef, offset: ["start start", "end start"] });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, 40]);

  return (
    <div className={styles.frame}>
      <section ref={hostRef} className={styles.panel} aria-labelledby="hero-title">
        <span className={styles.grain} aria-hidden="true" />
        <div className={`${shared.container} ${styles.grid}`}>
          <div className={styles.text}>
            <p className={`${styles.eyebrow} ${styles.fade}`} style={{ animationDelay: "0ms" }}>
              Perícia grafotécnica e documentoscopia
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
              Análise técnica de assinaturas e documentos para advogados, escritórios e empresas: do exame comparativo à
              revisão de um laudo no processo.
            </p>
            <div className={`${styles.ctas} ${styles.fade}`} style={{ animationDelay: "600ms" }}>
              <Magnetic>
                <a href="#solicitar" className={`${shared.btn} ${shared.btnPrimary}`}>
                  Solicitar análise{" "}
                  <span className={shared.arrow} aria-hidden="true">
                    →
                  </span>
                </a>
              </Magnetic>
              <Magnetic>
                <a href="#servicos" className={`${shared.btn} ${shared.btnGhostLight}`}>
                  Conhecer os serviços
                </a>
              </Magnetic>
            </div>
            <dl className={`${styles.facts} ${styles.fade}`} style={{ animationDelay: "750ms" }}>
              <div>
                <dt>
                  <CountUp value={4} duration={1200} />
                </dt>
                <dd>serviços periciais</dd>
              </div>
              <div>
                <dt>SHA‑256</dt>
                <dd>registro de cada arquivo recebido</dd>
              </div>
              <div>
                <dt>
                  <CountUp value={7} duration={1200} />
                </dt>
                <dd>etapas acompanhadas na área do cliente</dd>
              </div>
            </dl>
          </div>

          <div className={styles.figure}>
            <motion.div className={styles.parallax} style={{ y: reduce ? 0 : parallaxY }}>
              <div className={`${styles.plate} ${styles.fade}`} style={{ animationDelay: "300ms" }}>
                <HeroLamina />
              </div>
            </motion.div>
          </div>
        </div>

        <div className={`${shared.container} ${styles.footer}`}>
          <p>Observe o documento. Entenda o contexto. Conheça o método.</p>
          <a href="#manifesto" className={styles.scroll} aria-label="Rolar para o próximo conteúdo">
            <span>Rolar</span>
            <i aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
