"use client";

import { useId } from "react";
import { areaPath, barRects, linePath, ringDash } from "@/lib/charts";
import styles from "./charts.module.css";

type Tone = "blue" | "green" | "red" | "amber" | "light";

/** Small trend line (inside indicator cards). Decorative: the number beside it carries the meaning. */
export function Sparkline({ values, tone = "blue" }: { values: number[]; tone?: Tone }) {
  return (
    <svg
      className={`${styles.spark} ${styles[tone]}`}
      viewBox="0 0 100 24"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={linePath(values, 100, 24, 3)} pathLength={1} className={styles.draw} />
    </svg>
  );
}

/** Filled trend curve with optional month labels. */
export function AreaChart({
  values,
  labels,
  tone = "blue",
  height = 120,
  label,
}: {
  values: number[];
  labels?: string[];
  tone?: Tone;
  height?: number;
  label: string;
}) {
  const id = useId();
  return (
    <figure className={styles.figure}>
      <svg
        className={`${styles.area} ${styles[tone]}`}
        viewBox={`0 0 400 ${height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={label}
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.28" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath(values, 400, height, 6)} fill={`url(#${id})`} className={styles.fadeIn} />
        <path d={linePath(values, 400, height, 6)} pathLength={1} className={styles.draw} />
      </svg>
      {labels && (
        <figcaption className={styles.axis} aria-hidden="true">
          {labels.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </figcaption>
      )}
    </figure>
  );
}

/** Vertical bars; the last one (the current period) in the accent colour. */
export function BarChart({
  values,
  labels,
  label,
  format = String,
}: {
  values: number[];
  labels: string[];
  label: string;
  /** How each bar's value is written under it, e.g. compact currency. */
  format?: (value: number) => string;
}) {
  const rects = barRects(values, 400, 120, 14);
  return (
    <figure className={styles.figure}>
      <svg className={styles.bars} viewBox="0 0 400 120" preserveAspectRatio="none" role="img" aria-label={label}>
        {rects.map((r, i) => (
          <rect
            key={labels[i]}
            x={r.x}
            y={r.y}
            width={r.width}
            height={r.height}
            rx={4}
            className={i === rects.length - 1 ? styles.barOn : styles.bar}
            style={{ animationDelay: `${i * 60}ms` }}
          />
        ))}
      </svg>
      <figcaption
        className={styles.axisBars}
        style={{ gridTemplateColumns: `repeat(${labels.length}, minmax(0, 1fr))` }}
        aria-hidden="true"
      >
        {labels.map((l, i) => (
          <span key={l}>
            <b className={styles.barValue}>{format(values[i])}</b>
            {l}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

/** Progress ring with the percentage in the middle. */
export function Ring({
  value,
  max,
  tone = "green",
  size = 64,
}: {
  value: number;
  max: number;
  tone?: Tone;
  size?: number;
}) {
  const [fill, c] = ringDash(value, max, 26);
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <svg
      className={`${styles.ring} ${styles[tone]}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={`${pct}%`}
    >
      <circle cx="32" cy="32" r="26" className={styles.ringTrack} />
      <circle
        cx="32"
        cy="32"
        r="26"
        className={styles.ringFill}
        strokeDasharray={`${fill} ${c}`}
        style={{ ["--c" as string]: `${c}` }}
        transform="rotate(-90 32 32)"
      />
      <text x="32" y="36.5" textAnchor="middle" className={styles.ringText}>
        {pct}%
      </text>
    </svg>
  );
}

export interface FunnelSegment {
  label: string;
  value: number;
  tone: "muted" | "soft" | "blue" | "green" | "amber";
}

/**
 * Proportional bar of the case pipeline, with a legend. With `onSelect`, each legend entry is a toggle button
 * that filters by that segment (`selected` is the active label).
 */
export function Funnel({
  segments,
  label,
  selected,
  onSelect,
}: {
  segments: FunnelSegment[];
  label: string;
  selected?: string | null;
  onSelect?: (label: string | null) => void;
}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  return (
    <div className={styles.funnel}>
      <div className={styles.funnelBar} role="img" aria-label={label}>
        {segments.map((s) => (
          <i
            key={s.label}
            className={`${styles[`seg_${s.tone}`]} ${selected && selected !== s.label ? styles.dim : ""}`}
            style={{ flexGrow: s.value || 0.0001, flexBasis: 0 }}
            title={`${s.label}: ${s.value}`}
          />
        ))}
      </div>
      <ul className={styles.legend}>
        {segments.map((s) => {
          const body = (
            <>
              <i className={styles[`seg_${s.tone}`]} aria-hidden="true" />
              {s.label} <strong>{s.value}</strong>
              <span className={styles.share}>{Math.round((s.value / total) * 100)}%</span>
            </>
          );
          return (
            <li key={s.label}>
              {onSelect ? (
                <button
                  type="button"
                  className={styles.legendButton}
                  aria-pressed={selected === s.label}
                  onClick={() => onSelect(selected === s.label ? null : s.label)}
                >
                  {body}
                </button>
              ) : (
                body
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Activity per day as a strip of tinted squares (oldest first). */
export function Heatmap({ counts, label }: { counts: number[]; label: string }) {
  const max = Math.max(...counts, 1);
  return (
    <div className={styles.heat} role="img" aria-label={label}>
      {counts.map((n, i) => (
        <i key={i} style={{ ["--a" as string]: n === 0 ? 0 : 0.18 + 0.82 * (n / max) }} title={`${n}`} />
      ))}
    </div>
  );
}
