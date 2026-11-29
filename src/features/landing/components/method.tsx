import { IMAGES, METHOD_STEPS } from "../content";
import { LandingPhoto } from "./landing-photo";
import shared from "./shared.module.css";
import styles from "./method.module.css";

export function Method() {
  return (
    <section id="como-funciona" className={`${shared.section} ${shared.screen}`} aria-labelledby="method-title">
      <div className={`${shared.container} wrap ${shared.split} ${styles.grid}`}>
        <div>
          <h2 id="method-title" className={shared.title}>
            Como funciona a perícia
          </h2>
          <p className={shared.lead}>Escopo, prazo e valor são definidos depois da triagem do material.</p>
          <ol className={styles.steps}>
            {METHOD_STEPS.map((step) => (
              <li key={step.number} className={styles.step}>
                <span className={styles.number}>{step.number}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <LandingPhoto
          src={IMAGES.method}
          alt="Bancada de perícia vista de cima: envelopes lacrados, documentos em fila, lupa, régua de escala e luvas."
          ratio="4/5"
          sizes="(min-width: 62rem) 90vw, 220vw"
          position="30% 50%"
          className={styles.photo}
        />
      </div>
    </section>
  );
}
