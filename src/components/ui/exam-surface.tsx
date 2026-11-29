import type { ReactNode } from "react";
import styles from "./exam-surface.module.css";

interface ExamSurfaceProps {
  as?: "div" | "section" | "aside";
  /** Faint measurement grid behind the content. */
  grid?: boolean;
  className?: string;
  children: ReactNode;
}

/** The dark "Sala de exame" surface: login art, overview header, integrity, delivered report. */
export function ExamSurface({ as: Tag = "div", grid = true, className = "", children }: ExamSurfaceProps) {
  return <Tag className={`${styles.surface} ${grid ? styles.grid : ""} ${className}`}>{children}</Tag>;
}

/** Translucent panel to place on an ExamSurface. */
ExamSurface.panelClass = styles.panel;
/** Muted text colour on an ExamSurface. */
ExamSurface.mutedClass = styles.muted;
