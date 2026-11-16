"use client";

import type { ServiceKey } from "@/types/domain";
import { LANDING_SERVICES } from "../content";
import { Reveal } from "./reveal";
import shared from "./shared.module.css";
import styles from "./services.module.css";

interface ServicesProps {
  /** Called when a row is activated; the page then moves to the request form. */
  onSelect: (service: ServiceKey) => void;
}

export function Services({ onSelect }: ServicesProps) {
  return (
    <section id="servicos" className={`${styles.section} ${shared.section}`} aria-labelledby="services-title">
      <div className={shared.container}>
        <header className={styles.header}>
          <Reveal as="p" className={shared.eyebrow}>
            Apoio à atuação jurídica
          </Reveal>
          <Reveal as="h2" index={1} className={shared.title}>
            <span id="services-title">Precisão técnica em diferentes momentos do caso.</span>
          </Reveal>
        </header>

        <ul className={styles.list}>
          {LANDING_SERVICES.map((service, i) => (
            <Reveal as="li" key={service.key} index={i} className={styles.item}>
              <button type="button" className={styles.row} onClick={() => onSelect(service.key)}>
                <span className={styles.number}>{String(i + 1).padStart(2, "0")}</span>
                <span className={styles.name}>{service.title}</span>
                <span className={styles.description}>{service.description}</span>
                <span className={styles.arrow} aria-hidden="true">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M8 20 20 8M10 8h10v10" />
                  </svg>
                </span>
                <span className="sr-only">Solicitar este serviço</span>
              </button>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
