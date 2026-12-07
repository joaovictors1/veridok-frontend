"use client";

import { Building, FileSearch, User } from "lucide-react";
import type { ComponentType } from "react";
import type { ServiceKey } from "@/types/domain";
import { AUDIENCES, LANDING_SERVICES } from "../content";
import type { Audience } from "../content";
import { Reveal } from "./reveal";
import { RevealLines } from "./reveal-lines";
import shared from "./shared.module.css";
import styles from "./audiences.module.css";

const ICONS: Record<Audience["key"], ComponentType<{ size?: number; "aria-hidden"?: boolean }>> = {
  lawyers: FileSearch,
  firms: Building,
  individuals: User,
};

const titleOf = (key: ServiceKey) => LANDING_SERVICES.find((s) => s.key === key)?.title ?? key;

interface AudiencesProps {
  /** Same flow as the service cards: preselect the service and move to the request form. */
  onSelect: (service: ServiceKey) => void;
}

export function Audiences({ onSelect }: AudiencesProps) {
  return (
    <section id="para-quem" className={`${styles.section} ${shared.section}`} aria-labelledby="audiences-title">
      <div className={shared.container}>
        <RevealLines id="audiences-title" className={`${shared.title} ${styles.title}`}>
          Para quem é a Veridok
        </RevealLines>

        <ul className={styles.cards}>
          {AUDIENCES.map((audience, i) => {
            const Icon = ICONS[audience.key];
            const headingId = `audience-${audience.key}`;
            return (
              <Reveal as="li" key={audience.key} index={i}>
                <article className={styles.card} aria-labelledby={headingId}>
                  <span className={styles.icon}>
                    <Icon size={22} aria-hidden={true} />
                  </span>
                  <h3 id={headingId} className={styles.name}>
                    {audience.title}
                  </h3>
                  <p className={styles.text}>{audience.text}</p>
                  <ul className={styles.services}>
                    {audience.services.map((key) => (
                      <li key={key}>
                        <button type="button" className={styles.service} onClick={() => onSelect(key)}>
                          {titleOf(key)}
                        </button>
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
