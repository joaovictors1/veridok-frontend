"use client";

import styles from "./segmented-filter.module.css";

export interface SegmentOption<K extends string> {
  key: K;
  label: string;
  count?: number;
}

/** A small group of mutually exclusive toggle buttons, each with an optional count. */
export function SegmentedFilter<K extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: SegmentOption<K>[];
  value: K;
  onChange: (key: K) => void;
}) {
  return (
    <div className={styles.group} role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          className={styles.option}
          aria-pressed={value === o.key}
          onClick={() => onChange(o.key)}
        >
          {o.label}
          {o.count !== undefined && <span className={styles.count}>{o.count}</span>}
        </button>
      ))}
    </div>
  );
}
