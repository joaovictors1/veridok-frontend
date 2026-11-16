import type { Tone } from "@/lib/constants";
import styles from "./status-pill.module.css";

interface StatusPillProps {
  status?: readonly [label: string, tone: Tone];
  label?: string;
  tone?: Tone;
}

export function StatusPill({ status, label, tone }: StatusPillProps) {
  const text = status ? status[0] : label;
  const color = status ? status[1] : (tone ?? "gray");
  return <span className={`${styles.pill} ${styles[color]}`}>{text}</span>;
}
