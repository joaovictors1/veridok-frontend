"use client";

import { ArrowRight } from "lucide-react";
import { PRACTICE_AREAS, type PracticeArea, type RequestedService } from "../content";
import { AREA_ICONS } from "./area-constellation";
import { Audiences } from "./audiences";
import { Reveal } from "./reveal";
import { RevealLines } from "./reveal-lines";
import shared from "./shared.module.css";
import styles from "./practice-areas.module.css";

/**
 * The six areas in full, one numbered row each. An area with a single specialty is one button; an area
 * that groups several shows a sub-button per specialty. Each leads to the request form with it chosen.
 * Rows and sub-buttons carry the anchors the header's "Áreas" menu links to.
 */
export function PracticeAreas({ onSelect }: { onSelect: (service: RequestedService) => void }) {
  return (
    <section id="areas" className={`${styles.section} ${shared.section}`} aria-labelledby="areas-title">
      <div className={shared.container}>
        <header className={styles.header}>
          <div>
            <RevealLines id="areas-title" className={`${shared.title} ${styles.title}`}>
              Uma central, seis áreas, dez especialidades.
            </RevealLines>
          </div>
          <Reveal as="p" index={2} className={styles.intro}>
            Cada área tem um perito responsável. A triagem indica quem examina o seu caso e o que é preciso enviar.
          </Reveal>
        </header>

        <ol className={styles.list}>
          {PRACTICE_AREAS.map((area, i) => (
            <Reveal as="li" key={area.key} index={i % 3} id={`area-${area.key}`} className={styles.item}>
              <AreaRow area={area} number={i + 1} onSelect={onSelect} />
            </Reveal>
          ))}
        </ol>

        <Audiences onSelect={onSelect} />
      </div>
    </section>
  );
}

function AreaRow({
  area,
  number,
  onSelect,
}: {
  area: PracticeArea;
  number: number;
  onSelect: (service: RequestedService) => void;
}) {
  const Icon = AREA_ICONS[area.key];
  const head = (
    <>
      <span className={styles.number}>{String(number).padStart(2, "0")}</span>
      <span className={styles.icon} aria-hidden="true">
        <Icon size={20} strokeWidth={1.75} />
      </span>
      <span className={styles.main}>
        <span className={styles.name}>{area.title}</span>
        <small className={styles.kicker}>{area.kicker}</small>
      </span>
      <span className={styles.text}>{area.text}</span>
    </>
  );

  if (area.specialties.length === 1) {
    return (
      <button type="button" className={styles.row} onClick={() => onSelect(area.specialties[0].key)}>
        {head}
        <span className={styles.go}>
          Solicitar <ArrowRight size={14} aria-hidden="true" />
        </span>
      </button>
    );
  }

  return (
    <div className={`${styles.row} ${styles.group}`}>
      {head}
      <ul className={styles.subs} aria-label={`Especialidades de ${area.title}`}>
        {area.specialties.map((s) => (
          <li key={s.key}>
            <button type="button" id={`especialidade-${s.key}`} className={styles.sub} onClick={() => onSelect(s.key)}>
              <span className={styles.subName}>{s.title}</span>
              <span className={styles.subText}>{s.text}</span>
              <ArrowRight size={14} aria-hidden="true" className={styles.subGo} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
