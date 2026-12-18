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
      {area === "documentos" && <SignatureFx />}
      {area === "calculos" && <CalcFx active={active} />}
      {area === "medica" && <MedicalFx />}
      {area === "digital" && <DigitalFx />}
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

/** A medical examination form fills in its findings (sample values). */
function MedicalFx() {
  return (
    <span className={styles.sheet}>
      <small>Exame pericial</small>
      {[
        ["Nexo causal", "presente"],
        ["Incapacidade", "parcial · 25%"],
        ["Data de início", "03/2024"],
      ].map(([label, value], i) => (
        <span key={label} className={styles.row} style={{ "--d": `${250 + i * 260}ms` } as CSSProperties}>
          <span>{label}</span>
          <b>{value}</b>
        </span>
      ))}
    </span>
  );
}

/** Three files are hashed one by one; two check out, the third was altered (sample hashes). */
function DigitalFx() {
  return (
    <span className={styles.sheet}>
      <small>Hash SHA-256</small>
      {(
        [
          ["a3f1…9c2e", true],
          ["7b0d…41fa", true],
          ["e95c…0b37", false],
        ] as const
      ).map(([hash, ok], i) => (
        <span key={hash} className={styles.row} style={{ "--d": `${250 + i * 300}ms` } as CSSProperties}>
          <span>{hash}</span>
          <em className={ok ? styles.ok : styles.altered}>{ok ? "íntegro" : "alterado"}</em>
        </span>
      ))}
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
