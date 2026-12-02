import { IMAGES } from "../content";
import { LandingPhoto } from "./landing-photo";
import { Reveal } from "./reveal";
import shared from "./shared.module.css";
import styles from "./manifesto.module.css";

export function Manifesto() {
  return (
    <section id="manifesto" className={`${styles.section} ${shared.section}`} aria-labelledby="manifesto-title">
      <span className={styles.bigNumber} aria-hidden="true">
        01
      </span>
      <div className={styles.words} aria-hidden="true">
        <span>TRAÇO · CONTEXTO</span>
        <span>MÉTODO · CLAREZA</span>
      </div>

      <div className={`${shared.container} ${styles.grid}`}>
        <div>
          <Reveal as="p" className={shared.eyebrow}>
            01 / O olhar técnico
          </Reveal>
          <Reveal as="h2" index={1} className={`${shared.title} ${styles.title}`} >
            <span id="manifesto-title">
              Onde um olhar vê uma assinatura, a perícia investiga <em>cada traço.</em>
            </span>
          </Reveal>
          <Reveal as="p" index={2} className={`${shared.lead} ${styles.lead}`}>
            Forma, pressão, ritmo e continuidade são comparados com padrões de confronto. O laudo apresenta os elementos
            técnicos observados, dentro do escopo examinado.
          </Reveal>
        </div>

        <Reveal index={2} className={styles.macro}>
          <LandingPhoto
            src={IMAGES.stroke}
            alt="Macrofotografia de um traço de caneta azul atravessando as fibras do papel."
            sizes="(min-width: 62rem) 40vw, 100vw"
            hoverZoom
            className={styles.macroPhoto}
          />
          {/* A real magnifier: the same photograph, enlarged inside the lens */}
          <span className={styles.lens} aria-hidden="true">
            <LandingPhoto src={IMAGES.stroke} alt="" sizes="40rem" className={styles.lensPhoto} />
            <span className={styles.lensTag}>× 3</span>
          </span>
        </Reveal>
      </div>
    </section>
  );
}
