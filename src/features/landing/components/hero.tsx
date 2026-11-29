import { IMAGES } from "../content";
import { LandingPhoto } from "./landing-photo";
import shared from "./shared.module.css";
import styles from "./hero.module.css";

/** Dealt hero: full-bleed photograph, the words in a solid box on its calm (left) side. */
export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title" data-enter>
      <LandingPhoto
        src={IMAGES.hero}
        alt="Assinatura em tinta azul ampliada por uma lupa de aro dourado sobre papel de algodão."
        priority
        sizes="(max-width: 62rem) 360vw, 100vw"
        position="70% 50%"
        className={styles.photo}
      />
      <div className={`${shared.container} wrap ${styles.wrap}`}>
        <div className={styles.box}>
          <h1 id="hero-title" className={styles.title}>
            Perícia grafotécnica para advogados e escritórios
          </h1>
          <p className={styles.lead}>
            São 4 serviços sobre assinaturas e documentos questionados, do exame comparativo à revisão técnica de um
            laudo.
          </p>
          <div className={styles.actions}>
            <a href="#solicitar" className={`${shared.btn} ${shared.btnPrimary}`}>
              Solicitar análise <span className={shared.arrow}>→</span>
            </a>
            <a href="#servicos" className={`${shared.btn} ${shared.btnOutline}`}>
              Ver os serviços
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
