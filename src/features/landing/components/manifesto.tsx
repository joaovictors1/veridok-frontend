import { MacroLoupe } from "./macro-loupe";
import { Reveal } from "./reveal";
import { RevealLines } from "./reveal-lines";
import shared from "./shared.module.css";
import styles from "./manifesto.module.css";

export function Manifesto() {
  return (
    <section id="manifesto" className={`${styles.section} ${shared.section}`} aria-labelledby="manifesto-title">
      <div className={`${shared.container} ${styles.grid}`}>
        <div>
          <RevealLines id="manifesto-title" className={`${shared.title} ${styles.title}`} emphasis="cada detalhe.">
            Onde um olhar vê só um documento, uma conta ou um arquivo, a perícia investiga
          </RevealLines>
          <Reveal as="p" index={2} className={`${shared.lead} ${styles.lead}`}>
            Assinaturas, cálculos, prontuários e arquivos digitais são confrontados com padrões, normas e registros. O
            laudo apresenta os elementos técnicos observados, dentro do escopo examinado.
          </Reveal>
        </div>

        <Reveal index={2} className={styles.macro}>
          <MacroLoupe />
        </Reveal>
      </div>
    </section>
  );
}
