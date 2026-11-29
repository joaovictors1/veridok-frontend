"use client";

import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { chapterState } from "@/lib/chapters";
import type { ServiceKey } from "@/types/domain";
import { LANDING_SERVICES } from "../content";
import { LandingPhoto } from "./landing-photo";
import shared from "./shared.module.css";
import styles from "./services.module.css";

const COUNT = LANDING_SERVICES.length;

/**
 * Dealt moment "photo-chapters": the section holds on screen while each service's photograph is
 * uncovered by the next from its foot upward; a panel on the lower left shows the current chapter.
 * Reduced motion: the four chapters as a plain list.
 */
export function Services({ onSelect }: { onSelect: (key: ServiceKey) => void }) {
  const reduce = useReducedMotion();
  const track = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const [state, setState] = useState(() => chapterState(0, COUNT));
  useMotionValueEvent(scrollYProgress, "change", (p) => setState(chapterState(p, COUNT)));

  const heading = (
    <div className={shared.container}>
      <h2 id="services-title" className={shared.title}>
        Serviços de perícia documental
      </h2>
      <p className={shared.lead}>Do exame da assinatura à revisão de um laudo já apresentado no processo.</p>
    </div>
  );

  if (reduce) {
    return (
      <section id="servicos" className={shared.section} aria-labelledby="services-title">
        {heading}
        <ol className={`${shared.container} wrap ${styles.list}`}>
          {LANDING_SERVICES.map((s, i) => (
            <li key={s.key} id={`servico-${s.key}`} className={styles.listItem}>
              <LandingPhoto src={s.image} alt={s.alt} ratio="16/9" sizes="(min-width: 62rem) 50vw, 100vw" />
              <Chapter index={i} onSelect={onSelect} />
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section
      id="servicos"
      ref={track}
      className={styles.section}
      aria-labelledby="services-title"
    >
      {LANDING_SERVICES.map((s, i) => (
        <span
          key={s.key}
          id={`servico-${s.key}`}
          className={styles.anchor}
          style={{ top: `${i * 75 + (i ? 30 : 0)}vh` }}
          aria-hidden="true"
        />
      ))}
      <div className={styles.stage}>
        <div className={styles.head}>{heading}</div>
        <div className={`${shared.container} wrap ${styles.frameWrap}`}>
          <div className={styles.frame}>
            {LANDING_SERVICES.map((s, i) => {
              const w = state.wipes[i];
              return (
                <div
                  key={s.key}
                  className={styles.layer}
                  style={{ clipPath: `inset(${(1 - w) * 100}% 0 0 0)`, zIndex: i }}
                  aria-hidden={i !== state.active}
                >
                  <div className={styles.zoom} style={{ transform: `scale(${1.06 - 0.06 * w})` }}>
                    <LandingPhoto src={s.image} alt={s.alt} sizes="(max-width: 62rem) 360vw, 100vw" />
                  </div>
                </div>
              );
            })}
            <div className={styles.panel} aria-live="polite">
              <Chapter key={state.active} index={state.active} onSelect={onSelect} />
              <ol className={styles.dots} aria-hidden="true">
                {LANDING_SERVICES.map((s, i) => (
                  <li key={s.key} className={i === state.active ? styles.dotOn : undefined} />
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Chapter({ index, onSelect }: { index: number; onSelect: (key: ServiceKey) => void }) {
  const s = LANDING_SERVICES[index];
  return (
    <div className={styles.chapter}>
      <p className={styles.number}>
        0{index + 1} <span>/ 0{COUNT}</span>
      </p>
      <h3 className={styles.chapterTitle}>{s.title}</h3>
      <p className={styles.chapterText}>{s.description}</p>
      <button
        type="button"
        className={`${shared.btn} ${shared.btnOutline} ${styles.select}`}
        onClick={() => onSelect(s.key)}
      >
        Solicitar este serviço <span className={shared.arrow}>→</span>
      </button>
    </div>
  );
}
