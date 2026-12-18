"use client";

import { X } from "lucide-react";
import { motion, useIsPresent } from "motion/react";
import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { DUR, EASE } from "@/components/motion/tokens";
import { useSafeReducedMotion } from "@/components/motion/use-safe-reduced-motion";
import styles from "./sheet.module.css";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface SheetProps {
  title: ReactNode;
  /** Short line above the title, e.g. the case id. */
  kicker?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  /** Wider panel for forms that need room, such as the report editor. */
  wide?: boolean;
  /** Accessible name of the close button. */
  closeLabel?: string;
}

/**
 * A panel that slides in from the right over the page: a quick look that keeps the list in place behind it.
 * Esc and the backdrop close it, focus stays inside, and a dialog opened from it handles its own Esc first.
 */
export function Sheet({ title, kicker, onClose, children, footer, wide, closeLabel = "Fechar prévia" }: SheetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const reduce = useSafeReducedMotion();
  const isPresent = useIsPresent();
  const presentRef = useRef(true);
  // Esc uses the latest onClose: a form inside may decide differently once it has unsaved changes.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    presentRef.current = isPresent;
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("[data-sheet-close]")?.focus();
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      const sheet = ref.current;
      if (e.defaultPrevented || !presentRef.current || !sheet) return;
      // A dialog opened from inside the sheet sits above it: let that one take the key.
      const top = Array.from(document.querySelectorAll('[aria-modal="true"]')).pop();
      if (top && top !== sheet) return;
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const items = Array.from(sheet.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      previous?.focus();
    };
  }, []);

  if (typeof document === "undefined") return null;
  return createPortal(
    <motion.div
      className={styles.backdrop}
      style={isPresent ? undefined : { pointerEvents: "none" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: DUR.fast, ease: EASE } }}
      transition={{ duration: DUR.base, ease: EASE }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={ref}
        className={`${styles.sheet} ${wide ? styles.wide : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={reduce ? { opacity: 0 } : { x: "100%" }}
        animate={reduce ? { opacity: 1 } : { x: 0 }}
        exit={reduce ? { opacity: 0 } : { x: "100%", transition: { duration: DUR.base, ease: EASE } }}
        transition={{ duration: DUR.base, ease: EASE }}
      >
        <header className={styles.header}>
          <div className={styles.titles}>
            {kicker && <p className={styles.kicker}>{kicker}</p>}
            <h2 id={titleId} className={styles.title}>
              {title}
            </h2>
          </div>
          <button type="button" className={styles.close} onClick={onClose} aria-label={closeLabel} data-sheet-close>
            <X size={18} aria-hidden="true" />
          </button>
        </header>
        <div className={styles.body}>{children}</div>
        {footer && <footer className={styles.footer}>{footer}</footer>}
      </motion.div>
    </motion.div>,
    document.body,
  );
}
