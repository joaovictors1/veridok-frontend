"use client";

import { Magnetic } from "@/components/motion";
import { useParallax } from "../lib/use-parallax";
import { HeroLamina } from "./hero-lamina";
import shared from "./shared.module.css";
import styles from "./hero.module.css";

export function Hero() {
  const { hostRef, targetRef } = useParallax<HTMLDivElement>(24);

  return (
    <div className={styles.frame}>
      <section
        ref={(el) => {
          hostRef.current = el;
        }}
        className={styles.panel}
        aria-labelledby="hero-title"
      >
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
                <dt>4</dt>
                <dd>serviços periciais</dd>
              </div>
              <div>
                <dt>SHA‑256</dt>
                <dd>registro de cada arquivo recebido</dd>
              </div>
              <div>
                <dt>7</dt>
                <dd>etapas acompanhadas na área do cliente</dd>
              </div>
            </dl>
          </div>

          <div className={styles.figure}>
            <div ref={targetRef} className={`${styles.plate} ${styles.fade}`} style={{ animationDelay: "300ms" }}>
              <HeroLamina />
            </div>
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
