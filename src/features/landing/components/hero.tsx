"use client";

import { useParallax } from "../lib/use-parallax";
import { HeroPlate } from "./hero-plate";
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
              Análise técnica de assinaturas e documentos para dar clareza às questões que importam no seu caso.
            </p>
            <div className={`${styles.ctas} ${styles.fade}`} style={{ animationDelay: "600ms" }}>
              <a href="#solicitar" className={`${shared.btn} ${shared.btnPrimary}`}>
                Solicitar análise <span className={shared.arrow} aria-hidden="true">→</span>
              </a>
              <a href="#servicos" className={`${shared.btn} ${shared.btnGhostLight}`}>
                Conhecer os serviços
              </a>
            </div>
            <p className={`${styles.support} ${styles.fade}`} style={{ animationDelay: "750ms" }}>
              Apoio técnico para advogados e escritórios.
            </p>
          </div>

          <figure className={styles.figure}>
            <div
              ref={targetRef}
              className={`${styles.plate} ${styles.fade}`}
              style={{ animationDelay: "300ms" }}
              role="img"
              aria-label="Ilustração de exame documental: folha com assinatura manuscrita fictícia, uma camada de comparação sobreposta e um círculo de ampliação sobre um traço, com três marcações: traço, ritmo e continuidade."
            >
              <HeroPlate />
            </div>
            <figcaption className={styles.caption}>Ilustração de exame documental</figcaption>
          </figure>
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
