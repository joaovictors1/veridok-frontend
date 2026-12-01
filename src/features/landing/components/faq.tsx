import { FAQ_ITEMS } from "../content";
import { Reveal } from "./reveal";
import { RevealLines } from "./reveal-lines";
import shared from "./shared.module.css";
import styles from "./faq.module.css";

export function Faq() {
  return (
    <section id="duvidas" className={`${styles.section} ${shared.section}`} aria-labelledby="faq-title">
      <div className={`${shared.container} ${styles.grid}`}>
        <header>
          <Reveal as="p" className={shared.eyebrow}>
            06 / Dúvidas
          </Reveal>
          <RevealLines id="faq-title" className={shared.title}>
            Antes de começar.
          </RevealLines>
        </header>

        <div className={styles.list}>
          {FAQ_ITEMS.map((item, i) => (
            <Reveal key={item.question} index={i}>
              <details className={styles.item}>
                <summary>
                  <span>{item.question}</span>
                  <i className={styles.plus} aria-hidden="true" />
                </summary>
                <p>{item.answer}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
