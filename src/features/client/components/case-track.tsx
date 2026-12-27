"use client";

import { useSafeReducedMotion } from "@/components/motion/use-safe-reduced-motion";
import { EASE } from "@/components/motion/tokens";
import { motion } from "motion/react";
import { useEffect, useRef, useState, ViewTransition } from "react";
import type { RefObject } from "react";
import { CASE_STAGES, stageOf } from "@/lib/client-case";
import { buildStrokePath } from "@/lib/stroke-path";
import { caseTrackName } from "@/lib/view-transitions";
import type { CaseRecord } from "@/types/domain";
import styles from "./case-track.module.css";

interface CaseTrackProps {
  record: Pick<CaseRecord, "id" | "status">;
  /** "lg" for the case detail page. */
  size?: "md" | "lg";
  /** Let the track travel between the list and the detail page (off for previews that never navigate). */
  share?: boolean;
  /** Keep the current dot still (landing previews, where nothing should pulse). */
  idle?: boolean;
}

/** The case's stages drawn as a pen stroke that writes itself up to the current stage. */
export function CaseTrack({ record, size = "md", share = true, idle = false }: CaseTrackProps) {
  const reduce = useSafeReducedMotion();
  const canvas = useRef<HTMLDivElement>(null);
  // Drawn at the canvas's true size, so the dots (placed in %) sit exactly on the stroke.
  const { width: W, height: H } = useSize(canvas, size === "lg" ? 60 : 44);
  const stage = stageOf(record);
  const delivered = record.status === "delivered";
  const stopped = record.status === "insufficient";
  const steps = CASE_STAGES.length;
  const reached = delivered ? steps : Math.min(stage, steps);
  const seed = Number(record.id.replace(/\D/g, "")) % 7;
  const { done, todo, xs, ys } = buildStrokePath({ steps, reached, width: W, height: H, seed });
  const currentLabel = delivered ? "Concluído" : CASE_STAGES[stage - 1];

  const track = (
    <div
      className={`${styles.track} ${size === "lg" ? styles.lg : ""} ${delivered ? styles.delivered : ""} ${idle ? styles.idle : ""}`}
      style={{ ["--steps" as string]: steps }}
    >
      <div ref={canvas} className={styles.canvas} aria-hidden="true">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={styles.svg}>
          {todo && <path d={todo} className={styles.todoPath} />}
          {done && (
            <motion.path
              d={done}
              className={styles.donePath}
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.4, ease: EASE, delay: 0.15 }}
            />
          )}
        </svg>
        {xs.map((x, i) => {
          const n = i + 1;
          const state = nodeState(n, stage, delivered, stopped);
          return (
            <span
              key={n}
              className={`${styles.dot} ${styles[state]}`}
              style={{ left: `${(x / W) * 100}%`, top: `${(ys[i] / H) * 100}%` }}
            >
              {state === "halted" ? "!" : null}
            </span>
          );
        })}
      </div>

      <ol className={styles.labels} aria-label="Etapas do caso">
        {CASE_STAGES.map((label, i) => {
          const n = i + 1;
          const state = nodeState(n, stage, delivered, stopped);
          const stateText = { done: "concluída", current: "em andamento", halted: "com pendência", todo: "a fazer" }[
            state
          ];
          return (
            <li key={label} className={styles[state]}>
              <span aria-hidden="true">{label}</span>
              <span className="sr-only">
                {label}: {stateText}
              </span>
            </li>
          );
        })}
      </ol>

      <p className={styles.summary}>
        {delivered ? "Todas as etapas concluídas" : `Etapa ${stage} de ${steps} — ${currentLabel}`}
        {stopped ? " · aguardando seu complemento" : ""}
      </p>
    </div>
  );

  if (!share) return track;
  return (
    <ViewTransition name={caseTrackName(record.id)} share="morph" default="none">
      {track}
    </ViewTransition>
  );
}

type NodeState = "done" | "current" | "halted" | "todo";

function nodeState(n: number, stage: number, delivered: boolean, stopped: boolean): NodeState {
  if (delivered || n < stage) return "done";
  if (n === stage) return stopped ? "halted" : "current";
  return "todo";
}

/** Tracks an element's rendered size so the stroke is drawn at true size (no distortion, no letterboxing). */
function useSize(ref: RefObject<HTMLElement | null>, fallbackHeight: number) {
  const [size, setSize] = useState({ width: 700, height: fallbackHeight });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      const height = Math.round(entry.contentRect.height);
      if (width > 0 && height > 0) setSize((s) => (s.width === width && s.height === height ? s : { width, height }));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}
