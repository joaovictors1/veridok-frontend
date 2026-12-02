"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import { DUR, EASE } from "@/components/motion/tokens";
import styles from "./toast.module.css";

export type ToastTone = "ok" | "warning" | "error";

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

const TOAST_MS = 4500;

/** The most recent `max` items, oldest first. */
export function visibleToasts<T>(items: T[], max = 3): T[] {
  return items.slice(-max);
}

type ToastFn = (message: string, tone?: ToastTone) => void;

const ToastContext = createContext<ToastFn>(() => undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => setItems((prev) => prev.filter((t) => t.id !== id)), []);

  const toast = useCallback<ToastFn>(
    (message, tone = "ok") => {
      const id = Date.now() + Math.random();
      setItems((prev) => visibleToasts([...prev, { id, message, tone }]));
      setTimeout(() => dismiss(id), TOAST_MS);
    },
    [dismiss],
  );

  const value = useMemo(() => toast, [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className={styles.region} aria-live="polite">
        <AnimatePresence mode="popLayout">
          {items.map((t) => (
            <motion.div
              key={t.id}
              layout
              className={`${styles.toast} ${styles[t.tone]}`}
              style={{ "--toast-ms": `${TOAST_MS}ms` } as CSSProperties}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 24, transition: { duration: DUR.fast, ease: EASE } }}
              transition={{ duration: DUR.base, ease: EASE }}
            >
              <span className={styles.message}>{t.message}</span>
              <button type="button" className={styles.close} aria-label="Fechar aviso" onClick={() => dismiss(t.id)}>
                ×
              </button>
              <span className={styles.timer} aria-hidden="true" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastFn {
  return useContext(ToastContext);
}

/** Runs an action and surfaces thrown errors as an error toast. */
export function useSafeAction() {
  const toast = useToast();
  return useCallback(
    (action: () => void) => {
      try {
        action();
      } catch (err) {
        toast(err instanceof Error ? err.message : "Não foi possível concluir a ação", "error");
      }
    },
    [toast],
  );
}
