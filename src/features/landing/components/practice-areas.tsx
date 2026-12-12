"use client";

import { ArrowRight } from "lucide-react";
import { PRACTICE_AREAS, type RequestedService } from "../content";
import { AREA_ICONS } from "./area-constellation";
import { Audiences } from "./audiences";
import { Reveal } from "./reveal";
import { RevealLines } from "./reveal-lines";
import shared from "./shared.module.css";
import styles from "./practice-areas.module.css";
import { SectionMark } from "./section-mark";

/** The six areas in full: one numbered row each, leading to the request form with the area chosen. */
export function PracticeAreas({ onSelect }: { onSelect: (service: RequestedService) => void }) {
  return (
    <section id="areas" className={`${styles.section} ${shared.section}`} aria-labelledby="areas-title">
      <div className={shared.container}>
        <header className={styles.header}>
          <div>
            <SectionMark n={1}>Áreas periciais</SectionMark>
            <RevealLines id="areas-title" className={`${shared.title} ${styles.title}`}>
              Uma central, seis áreas periciais.
            </RevealLines>
          </div>
          <Reveal as="p" index={2} className={styles.intro}>
            Cada área tem um perito responsável. A triagem indica quem examina o seu caso e o que é preciso enviar.
          </Reveal>
        </header>

        <ol className={styles.list}>
          {PRACTICE_AREAS.map((area, i) => {
            const Icon = AREA_ICONS[area.key];
            return (
              <Reveal as="li" key={area.key} index={i % 3}>
                <button type="button" className={styles.row} onClick={() => onSelect(area.request)}>
                  <span className={styles.number}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={styles.icon} aria-hidden="true">
                    <Icon size={20} strokeWidth={1.75} />
                  </span>
                  <span className={styles.main}>
                    <span className={styles.name}>{area.title}</span>
                    <small className={styles.kicker}>{area.kicker}</small>
                  </span>
                  <span className={styles.text}>{area.text}</span>
                  <span className={styles.go}>
                    Solicitar <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </button>
              </Reveal>
            );
          })}
        </ol>

        <Audiences onSelect={onSelect} />
      </div>
    </section>
  );
}
