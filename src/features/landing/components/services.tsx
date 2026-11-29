"use client";

import { useSafeReducedMotion } from "@/components/motion/use-safe-reduced-motion";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import type { MotionValue } from "motion/react";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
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
  const reduce = useSafeReducedMotion();
  const track = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  // Only the active chapter is React state (a number, so scrolling inside a chapter re-renders nothing);
  // the photographs' wipe and zoom run on motion values.
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (p) => setActive(chapterState(p, COUNT).active));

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
      <section id="servicos" ref={track} className={shared.section} aria-labelledby="services-title">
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
    <section id="servicos" ref={track} className={styles.section} aria-labelledby="services-title">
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
            {LANDING_SERVICES.map((s, i) => (
              <Layer key={s.key} index={i} progress={scrollYProgress} hidden={i !== active}>
                <LandingPhoto src={s.image} alt={s.alt} sizes="(max-width: 62rem) 360vw, 100vw" />
              </Layer>
            ))}
            <div className={styles.panel} aria-live="polite">
              <Chapter key={active} index={active} onSelect={onSelect} />
              <ol className={styles.dots} aria-hidden="true">
                {LANDING_SERVICES.map((s, i) => (
                  <li key={s.key} className={i === active ? styles.dotOn : undefined} />
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

interface LayerProps {
  index: number;
  progress: MotionValue<number>;
  hidden: boolean;
  children: ReactNode;
}

/** One chapter's photograph: uncovered from its foot upward and settling from a slight zoom. */
function Layer({ index, progress, hidden, children }: LayerProps) {
  const wipe = useTransform(progress, (p) => chapterState(p, COUNT).wipes[index]);
  const clipPath = useTransform(wipe, (w) => `inset(${(1 - w) * 100}% 0 0 0)`);
  const scale = useTransform(wipe, (w) => 1.06 - 0.06 * w);
  return (
    <motion.div className={styles.layer} style={{ clipPath, zIndex: index }} aria-hidden={hidden}>
      <motion.div className={styles.zoom} style={{ scale }}>
        {children}
      </motion.div>
    </motion.div>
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
