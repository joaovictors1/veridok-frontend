"use client";

import { useEffect, useRef, useState } from "react";
import { CaseTrack } from "@/features/client/components/case-track";
import type { CaseRecord } from "@/types/domain";
import { METHOD_STEPS } from "../content";
import { pickActiveStep } from "../lib/active-step";
import { Reveal, useInViewOnce } from "./reveal";
import { RevealLines } from "./reveal-lines";
import shared from "./shared.module.css";
import styles from "./method.module.css";

/** Each method step shown as a demonstrative case. The domain has no earlier status than "triage", so steps 1 and 2 share the track position. */
const STEP_CASES = [
  { id: "VD-1042", status: "triage" },
  { id: "VD-1042", status: "triage" },
  { id: "VD-1042", status: "examination" },
  { id: "VD-1042", status: "delivered" },
] as unknown as readonly CaseRecord[];

const STAGE_CAPTIONS = [
  "O pedido chega com o contexto e o serviço de interesse.",
  "O material é avaliado antes de qualquer exame.",
  "A análise técnica segue o escopo definido.",
  "O resultado é apresentado conforme o serviço contratado.",
] as const;

export function Method() {
  const listRef = useInViewOnce<HTMLOListElement>();
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const els = stepRefs.current.filter((el): el is HTMLLIElement => el !== null);
    if (els.length === 0) return;
    const ratios = els.map(() => 0);
    let current = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const i = els.indexOf(entry.target as HTMLLIElement);
          if (i !== -1) ratios[i] = entry.isIntersecting ? entry.intersectionRatio : 0;
        }
        const next = pickActiveStep(ratios, current);
        if (next !== current) {
          current = next;
          setActive(next);
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1], rootMargin: "-30% 0px -40% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const step = METHOD_STEPS[active];

  return (
    <section id="como-funciona" className={`${styles.section} ${shared.section}`} aria-labelledby="method-title">
      <div className={shared.container}>
        <header className={styles.header}>
          <RevealLines id="method-title" className={`${shared.title} ${styles.title}`}>
            Do primeiro documento à entrega técnica.
          </RevealLines>
        </header>

        <div className={styles.body}>
          <ol ref={listRef} className={styles.steps}>
            {METHOD_STEPS.map((s, i) => (
              <li
                key={s.number}
                ref={(el) => {
                  stepRefs.current[i] = el;
                }}
                className={`${styles.step} ${i === active ? styles.current : ""}`}
                style={{ ["--i" as string]: i }}
              >
                <span className={styles.line} aria-hidden="true" />
                <span className={styles.number} aria-hidden="true">
                  {s.number}
                </span>
                <h3>
                  <span className="sr-only">{s.number} / </span>
                  {s.title}
                </h3>
                <p>{s.text}</p>
                <div className={styles.mini} aria-hidden="true">
                  <CaseTrack record={STEP_CASES[i]} share={false} idle />
                </div>
              </li>
            ))}
          </ol>

          <div className={styles.stageWrap} aria-hidden="true">
            <div className={styles.stage}>
              <div className={styles.stageHead}>
                <small>Caso VD-1042</small>
                <span className={styles.stageName}>
                  {step.number} · {step.title}
                </span>
              </div>
              <CaseTrack key={active} record={STEP_CASES[active]} share={false} idle />
              <p className={styles.caption}>{STAGE_CAPTIONS[active]}</p>
              <small className={styles.stageNote}>Prévia ilustrativa · dados fictícios</small>
            </div>
          </div>
        </div>

        <Reveal as="p" className={styles.note}>
          Escopo, prazo e condições são definidos após a avaliação do material.
        </Reveal>
      </div>
    </section>
  );
}
