import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./alert.module.css";

interface AlertProps {
  tone?: "amber" | "red" | "blue" | "green";
  children: ReactNode;
  className?: string;
}

const ICONS = { amber: TriangleAlert, red: CircleAlert, blue: Info, green: CircleCheck } as const;

/** A tinted note led by its tone's icon: the tone reads from colour and shape, never from a side stripe. */
export function Alert({ tone = "blue", children, className = "" }: AlertProps) {
  const Icon = ICONS[tone];
  return (
    <div className={`${styles.alert} ${styles[tone]} ${className}`} role={tone === "red" ? "alert" : undefined}>
      <Icon className={styles.icon} size={18} aria-hidden="true" />
      <div className={styles.body}>{children}</div>
    </div>
  );
}
