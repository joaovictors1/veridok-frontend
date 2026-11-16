import type { ReactNode } from "react";
import styles from "./alert.module.css";

interface AlertProps {
  tone?: "amber" | "red" | "blue" | "green";
  children: ReactNode;
  className?: string;
}

export function Alert({ tone = "blue", children, className = "" }: AlertProps) {
  return (
    <div className={`${styles.alert} ${styles[tone]} ${className}`} role={tone === "red" ? "alert" : undefined}>
      {children}
    </div>
  );
}
