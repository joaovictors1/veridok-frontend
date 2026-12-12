"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { useSafeReducedMotion } from "@/components/motion";
import type { AreaKey } from "../content";
import styles from "./area-fx.module.css";

/**
 * A small, illustrative moment per practice area, played over the photo while the card is in the
 * spotlight. Everything here is decoration (aria-hidden): figures are sample values, not data.
 * Effects are driven by the card's [data-active] attribute, so they replay on every visit.
 */
export function AreaFx({ area, active }: { area: AreaKey; active: boolean }) {
  return (
    <span className={styles.fx} aria-hidden="true">
      {area === "grafotecnica" && <SignatureFx />}
      {area === "papiloscopia" && <MinutiaeFx />}
      {area === "documentoscopia" && <UvFx />}
      {area === "pjecalc" && <CalcFx active={active} />}
      {area === "contabil" && <LedgerFx />}
      {area === "ambiental" && <SampleFx />}
    </span>
  );
}

/** A signature writes itself in investigation blue. */
function SignatureFx() {
  return (
    <svg className={styles.signature} viewBox="0 0 220 90" preserveAspectRatio="xMidYMid meet">
      <path
        pathLength={1}
        d="M14 62c14-30 34-52 46-44 10 7-6 46-20 52-11 5-6-16 10-22 18-7 30 8 44 4 13-4 14-22 24-20 9 2 0 24 9 26 10 2 18-24 28-22 8 2 4 18 14 18 12 0 22-14 34-26"
      />
      <path pathLength={1} className={styles.underline} d="M30 80c50-6 110-8 170-12" />
    </svg>
  );
}

/** A scan line passes over the print and marks the points of comparison. */
function MinutiaeFx() {
  return (
    <>
      <span className={styles.scan} />
      {[
        [34, 38],
        [52, 56],
        [44, 26],
        [62, 44],
      ].map(([x, y], i) => (
        <span
          key={i}
          className={styles.point}
          style={{ left: `${x}%`, top: `${y}%`, "--d": `${500 + i * 280}ms` } as CSSProperties}
        >
          <small>{String(i + 1).padStart(2, "0")}</small>
        </span>
      ))}
    </>
  );
}

/** An ultraviolet lamp sweeps the paper and reveals the hidden security print. */
function UvFx() {
  return (
    <>
      <span className={styles.uv}>
        <svg viewBox="0 0 200 120" preserveAspectRatio="none">
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M0 ${20 + i * 10} C 40 ${i * 10}, 80 ${40 + i * 10}, 120 ${18 + i * 10} S 180 ${i * 10}, 200 ${24 + i * 10}`} />
          ))}
        </svg>
      </span>
      <span className={styles.tag}>UV · 365 nm</span>
    </>
  );
}

/** Counts a number up from zero while `run` is true. */
function useCount(target: number, run: boolean, ms = 1400) {
  const reduce = useSafeReducedMotion();
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!run || reduce) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      setValue(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, run, ms, reduce]);
  return reduce ? target : value;
}

const BRL = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** A liquidation sheet fills in, line by line, and the total runs up. */
function CalcFx({ active }: { active: boolean }) {
  const total = useCount(18432.57, active, 1800);
  return (
    <span className={styles.sheet}>
      {[
        ["Horas extras 50%", "9.874,20"],
        ["Reflexos em DSR", "1.645,70"],
        ["FGTS + 40%", "6.912,67"],
      ].map(([label, value], i) => (
        <span key={label} className={styles.row} style={{ "--d": `${200 + i * 220}ms` } as CSSProperties}>
          <span>{label}</span>
          <b>{value}</b>
        </span>
      ))}
      <span className={`${styles.row} ${styles.total}`} style={{ "--d": "900ms" } as CSSProperties}>
        <span>Total</span>
        <b>R$ {BRL.format(total)}</b>
      </span>
    </span>
  );
}

/** A trial balance chart rises bar by bar, and one bar is flagged for review. */
function LedgerFx() {
  const bars = [42, 64, 50, 78, 58, 92];
  return (
    <span className={styles.ledger}>
      <small>Balancete · conferência</small>
      <span className={styles.bars}>
        {bars.map((h, i) => (
          <i
            key={i}
            className={i === 3 ? styles.flag : undefined}
            style={{ height: `${h}%`, "--d": `${150 + i * 110}ms` } as CSSProperties}
          />
        ))}
      </span>
    </span>
  );
}

/** A soil sample runs through analysis and its readings appear. */
function SampleFx() {
  return (
    <span className={styles.sample}>
      <span className={styles.sampleHead}>
        <small>Amostra 03 · solo</small>
        <small className={styles.done}>análise concluída</small>
      </span>
      <span className={styles.progress}>
        <i />
      </span>
      <span className={styles.readings}>
        <span>
          pH <b>6,4</b>
        </span>
        <span>
          Umidade <b>18%</b>
        </span>
        <span>
          Matéria org. <b>3,1%</b>
        </span>
      </span>
    </span>
  );
}
