"use client";

import { AREAS, type AreaKey } from "@/lib/areas";
import styles from "./area-picker.module.css";

interface AreaPickerProps {
  legend: string;
  value: AreaKey[];
  onChange: (areas: AreaKey[]) => void;
  disabled?: boolean;
  /** Form field name: each checked area is submitted as one value. */
  name?: string;
}

/** Checkbox group of the six areas, in the house order. */
export function AreaPicker({ legend, value, onChange, disabled, name }: AreaPickerProps) {
  return (
    <fieldset className={styles.group} disabled={disabled}>
      <legend>{legend}</legend>
      <div className={styles.list}>
        {AREAS.map((area) => (
          <label key={area.key} className={styles.option}>
            <input
              type="checkbox"
              name={name}
              value={area.key}
              checked={value.includes(area.key)}
              onChange={(e) =>
                onChange(
                  e.target.checked
                    ? AREAS.map((a) => a.key).filter((k) => k === area.key || value.includes(k))
                    : value.filter((k) => k !== area.key),
                )
              }
            />
            <span>{area.title}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
