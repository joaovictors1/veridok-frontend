"use client";

import { useSpotlight } from "@/components/motion";
import type { ServiceKey } from "@/types/domain";
import type { LandingService } from "../content";
import { LANDING_SERVICES } from "../content";
import { LandingPhoto } from "./landing-photo";
import { Reveal } from "./reveal";
import { RevealLines } from "./reveal-lines";
import shared from "./shared.module.css";
import styles from "./services.module.css";

interface ServicesProps {
  /** Called when a card is activated; the page then moves to the request form. */
  onSelect: (service: ServiceKey) => void;
}

export function Services({ onSelect }: ServicesProps) {
  return (
    <section id="servicos" className={`${styles.section} ${shared.section}`} aria-labelledby="services-title">
      <div className={shared.container}>
        <header className={styles.header}>
          <div>
            <Reveal as="p" className={`${shared.eyebrow} ${styles.eyebrow}`}>
              02 / Serviços
            </Reveal>
            <RevealLines id="services-title" className={`${shared.title} ${styles.title}`}>
              Apoio técnico à atuação jurídica
            </RevealLines>
          </div>
          <Reveal as="p" index={2} className={styles.intro}>
            Quatro serviços, do exame da assinatura à revisão de um laudo já apresentado no processo.
          </Reveal>
        </header>

        <ul className={styles.cards}>
          {LANDING_SERVICES.map((service, i) => (
            <Reveal as="li" key={service.key} index={i}>
              <ServiceCard service={service} number={i + 1} onSelect={onSelect} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ServiceCard({
  service,
  number,
  onSelect,
}: {
  service: LandingService;
  number: number;
  onSelect: (service: ServiceKey) => void;
}) {
  const { ref: spotRef, onPointerMove } = useSpotlight<HTMLButtonElement>();
  return (
    <button
      ref={spotRef}
      type="button"
      className={styles.card}
      data-spotlight=""
      onPointerMove={onPointerMove}
      onClick={() => onSelect(service.key)}
    >
      <LandingPhoto
        src={service.image}
        alt={service.alt}
        sizes="(min-width: 62rem) 25vw, (min-width: 40rem) 50vw, 100vw"
        className={styles.photo}
      />
      <span className={styles.number}>{String(number).padStart(2, "0")}</span>
      <span className={styles.body}>
        <span className={styles.name}>{service.title}</span>
        <span className={styles.description}>{service.description}</span>
        <span className={styles.go}>
          Solicitar este serviço <span aria-hidden="true">→</span>
        </span>
      </span>
    </button>
  );
}
