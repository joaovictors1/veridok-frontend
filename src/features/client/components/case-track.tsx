"use client";

import { useSafeReducedMotion } from "@/components/motion/use-safe-reduced-motion";
import { EASE } from "@/components/motion/tokens";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { CASE_STAGES, stageOf } from "@/lib/client-case";
import { buildStrokePath } from "@/lib/stroke-path";
import type { CaseRecord } from "@/types/domain";
import styles from "./case-track.module.css";

const H = 44;

interface CaseTrackProps {
  record: CaseRecord;
  /** "lg" for the case detail page. */
  size?: "md" | "lg";
}

/** The case's stages drawn as a pen stroke that writes itself up to the current stage. */
export function CaseTrack({ record, size = "md" }: CaseTrackProps) {
  const reduce = useSafeReducedMotion();
  const canvas = useRef<HTMLDivElement>(null);
  const W = useWidth(canvas, 700);
  const stage = stageOf(record);
  const delivered = record.status === "delivered";
  const stopped = record.status === "insufficient";
  const steps = CASE_STAGES.length;
  const reached = delivered ? steps : Math.min(stage, steps);
  const seed = Number(record.id.replace(/\D/g, "")) % 7;
  const { done, todo, xs } = buildStrokePath({ steps, reached, width: W, height: H, seed });
  const ys = nodeYs(xs.length, seed, W);
  const currentLabel = delivered ? "Concluído" : CASE_STAGES[stage - 1];

  return (
    <div className={`${styles.track} ${size === "lg" ? styles.lg : ""} ${delivered ? styles.delivered : ""}`}>
      <div ref={canvas} className={styles.canvas} aria-hidden="true">
        <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg}>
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
}

type NodeState = "done" | "current" | "halted" | "todo";

function nodeState(n: number, stage: number, delivered: boolean, stopped: boolean): NodeState {
  if (delivered || n < stage) return "done";
  if (n === stage) return stopped ? "halted" : "current";
  return "todo";
}

/** The y of each stage centre, read from the same geometry the stroke uses. */
function nodeYs(steps: number, seed: number, width: number): number[] {
  return Array.from({ length: steps }, (_, i) => {
    const p = buildStrokePath({ steps, reached: i + 1, width, height: H, seed });
    return p.point?.y ?? lastY(p.done);
  });
}

function lastY(d: string): number {
  const nums = d.match(/-?\d+(?:\.\d+)?/g) ?? ["0", String(H / 2)];
  return Number(nums[nums.length - 1]);
}

/** Tracks an element's rendered width so the stroke is drawn at true size (no distortion). */
function useWidth(ref: RefObject<HTMLElement | null>, fallback: number): number {
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      if (w > 0) setWidth(w);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}
