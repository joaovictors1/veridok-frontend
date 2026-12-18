"use client";

import { ArrowRight } from "lucide-react";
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
            <RevealLines id="services-title" className={`${shared.title} ${styles.title}`}>
              Apoio técnico à atuação jurídica
            </RevealLines>
          </div>
          <Reveal as="p" index={2} className={styles.intro}>
            Quatro formas de apoio técnico, em qualquer área: do exame inicial à revisão de um laudo já apresentado no
            processo.
          </Reveal>
        </header>

        <ul className={styles.cards}>
          {LANDING_SERVICES.map((service, i) => (
            <Reveal as="li" key={service.key} index={i}>
              <ServiceCard service={service} onSelect={onSelect} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ServiceCard({ service, onSelect }: { service: LandingService; onSelect: (service: ServiceKey) => void }) {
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
        // Landscape photos fill tall cards: the drawn image is about twice the card's width.
        sizes="(min-width: 62rem) 50vw, (min-width: 40rem) 100vw, 200vw"
        quality={90}
        className={styles.photo}
      />
      <span className={styles.body}>
        <small className={styles.scope}>{service.scope}</small>
        <span className={styles.name}>{service.title}</span>
        <span className={styles.description}>{service.description}</span>
        <span className={styles.go}>
          Solicitar este serviço <ArrowRight size={14} aria-hidden="true" />
        </span>
      </span>
    </button>
  );
}
