import { FAQ_ITEMS } from "../content";
import shared from "./shared.module.css";
import styles from "./faq.module.css";

export function Faq() {
  return (
    <section
      id="duvidas"
      className={`${styles.section} ${shared.section} ${shared.screen}`}
      aria-labelledby="faq-title"
    >
      <div className={`${shared.container} wrap ${shared.split} ${shared.split57} ${styles.grid}`}>
        <header>
          <h2 id="faq-title" className={shared.title}>
            Dúvidas frequentes
          </h2>
        </header>

        <div className={styles.list}>
          {FAQ_ITEMS.map((item) => (
            <div key={item.question}>
              <details className={styles.item}>
                <summary>
                  <span>{item.question}</span>
                  <i className={styles.plus} aria-hidden="true" />
                </summary>
                <p>{item.answer}</p>
              </details>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
