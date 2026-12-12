"use client";

import { useEffect, useRef, useState } from "react";
import { useSafeReducedMotion } from "@/components/motion";
import { CaseTrack } from "@/features/client/components/case-track";
import type { CaseRecord } from "@/types/domain";
import { METHOD_STEPS } from "../content";
import { Reveal } from "./reveal";
import { RevealLines } from "./reveal-lines";
import shared from "./shared.module.css";
import styles from "./method.module.css";
import { SectionMark } from "./section-mark";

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

/** How long each step stays on stage while the section plays by itself. */
const STEP_MS = 2800;

/**
 * One screen: the case track on stage, the four steps under it. In view, the case walks through
 * the steps by itself (a fill bar times each one); pointing at or focusing a step takes over and
 * pauses the walk. Reduced motion: no walk, the steps still answer the pointer.
 */
export function Method() {
  const rootRef = useRef<HTMLElement>(null);
  const reduce = useSafeReducedMotion();
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [held, setHeld] = useState(false);
  const playing = inView && !held && !reduce;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.45 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setActive((i) => (i + 1) % METHOD_STEPS.length), STEP_MS);
    return () => window.clearTimeout(id);
  }, [playing, active]);

  const step = METHOD_STEPS[active];
  const take = (i: number) => {
    setActive(i);
    setHeld(true);
  };

  return (
    <section
      ref={rootRef}
      id="como-funciona"
      className={`${styles.section} ${shared.section}`}
      aria-labelledby="method-title"
      data-playing={playing}
      style={{ ["--step-ms" as string]: `${STEP_MS}ms` }}
    >
      <div className={shared.container}>
        <header className={styles.header}>
          <div>
            <SectionMark n={5}>Como funciona</SectionMark>
            <RevealLines id="method-title" className={`${shared.title} ${styles.title}`}>
              Do primeiro documento à entrega técnica.
            </RevealLines>
          </div>
          <Reveal as="p" className={styles.note}>
            Escopo, prazo e condições são definidos após a avaliação do material.
          </Reveal>
        </header>

        <div className={styles.stage} aria-hidden="true">
          <div className={styles.stageHead}>
            <small>Caso VD-1042 · prévia com dados fictícios</small>
            <span className={styles.stageName}>
              {step.number} {step.title}
            </span>
          </div>
          <CaseTrack key={active} record={STEP_CASES[active]} share={false} idle />
          <p className={styles.caption}>{STAGE_CAPTIONS[active]}</p>
        </div>

        <ol className={styles.steps} onPointerLeave={() => setHeld(false)}>
          {METHOD_STEPS.map((s, i) => (
            <li key={s.number}>
              <button
                type="button"
                className={styles.step}
                aria-current={i === active ? "step" : undefined}
                onPointerEnter={() => take(i)}
                onFocus={() => take(i)}
                onBlur={() => setHeld(false)}
                onClick={() => take(i)}
              >
                <span className={styles.bar} aria-hidden="true">
                  <i key={i === active ? `on-${active}` : "off"} />
                </span>
                <span className={styles.number} aria-hidden="true">
                  {s.number}
                </span>
                <span className={styles.stepTitle}>
                  <span className="sr-only">{s.number} / </span>
                  {s.title}
                </span>
                <span className={styles.text}>{s.text}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
