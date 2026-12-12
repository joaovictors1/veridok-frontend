"use client";

import { Building, FileSearch, User } from "lucide-react";
import type { ComponentType } from "react";
import type { ServiceKey } from "@/types/domain";
import { AUDIENCES, LANDING_SERVICES } from "../content";
import type { Audience } from "../content";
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
    <div className={styles.block}>
      <p className={styles.label}>Para quem</p>
      <ul className={styles.cards}>
        {AUDIENCES.map((audience) => {
          const Icon = ICONS[audience.key];
          const headingId = `audience-${audience.key}`;
          return (
            <li key={audience.key}>
              <article className={styles.card} aria-labelledby={headingId}>
                <h3 id={headingId} className={styles.name}>
                  <Icon size={18} aria-hidden={true} />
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
            </li>
          );
        })}
      </ul>
    </div>
  );
}
