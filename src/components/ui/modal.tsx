"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion, useIsPresent } from "motion/react";
import { createPortal } from "react-dom";
import type { FormEvent, ReactNode } from "react";
import { DUR, EASE } from "@/components/motion/tokens";
import { Button } from "./button";
import { Textarea, FormField } from "./form";
import styles from "./modal.module.css";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface ModalProps {
  title: string;
  children?: ReactNode;
  submitLabel?: string;
  danger?: boolean;
  onClose: () => void;
  /**
   * Receives the form data. Throw an Error to show its message inside the dialog. Return content to keep the
   * dialog open as a receipt of what was done, with `doneTitle` and a single "Pronto" button.
   */
  onSubmit: (data: FormData) => void | ReactNode | Promise<void | ReactNode>;
  doneTitle?: string;
}

export function Modal({
  title,
  children,
  submitLabel = "Confirmar",
  danger,
  onClose,
  onSubmit,
  doneTitle,
}: ModalProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const titleId = useId();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<ReactNode>(null);

  useEffect(() => {
    if (done) formRef.current?.querySelector<HTMLElement>("footer button")?.focus();
  }, [done]);
  // While the exit animation plays the dialog is inert: no keys, no submit, no pointer events.
  const isPresent = useIsPresent();
  const presentRef = useRef(true);
  useEffect(() => {
    presentRef.current = isPresent;
  }, [isPresent]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const form = formRef.current;
    const first = form?.querySelector<HTMLElement>("input, select, textarea");
    (first ?? form?.querySelector<HTMLElement>("button[type=submit]"))?.focus();
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      // A palette (or anything else) above the modal already handled this key.
      if (e.defaultPrevented || !presentRef.current) return;
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !form) return;
      const items = Array.from(form.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstItem) {
        e.preventDefault();
        lastItem.focus();
      } else if (!e.shiftKey && document.activeElement === lastItem) {
        e.preventDefault();
        firstItem.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      previous?.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!presentRef.current || busy) return;
    setError("");
    setBusy(true);
    try {
      const receipt = await onSubmit(new FormData(e.currentTarget));
      setBusy(false); // a dialog re-opened during its exit animation reuses this instance
      if (receipt != null && typeof receipt !== "boolean") setDone(receipt);
      else onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível concluir a ação");
      setBusy(false);
    }
  }

  // Portal to <body>: animated ancestors keep a transform, which would trap position: fixed inside them.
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
      <motion.form
        ref={formRef}
        className={styles.modal}
        initial={{ opacity: 0, y: 10, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.97, transition: { duration: DUR.fast, ease: EASE } }}
        transition={{ duration: DUR.base, ease: EASE }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onSubmit={handleSubmit}
        noValidate
      >
        <header className={styles.header}>
          <h2 id={titleId}>{done ? (doneTitle ?? title) : title}</h2>
        </header>
        {done ? (
          <div className={styles.body} role="status">
            {done}
          </div>
        ) : (
          <div className={styles.body}>
            {children}
            <p className={styles.error} role="alert">
              {error}
            </p>
          </div>
        )}
        <footer className={styles.footer}>
          {done ? (
            <Button onClick={onClose}>Pronto</Button>
          ) : (
            <>
              <Button variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" variant={danger ? "danger" : "primary"} busy={busy}>
                {submitLabel}
              </Button>
            </>
          )}
        </footer>
      </motion.form>
    </motion.div>,
    document.body,
  );
}

interface ConfirmDialogProps {
  title: string;
  children?: ReactNode;
  confirmLabel?: string;
  danger?: boolean;
  /** When set, a required reason textarea is shown with this label. */
  reasonLabel?: string;
  /** When set, the action stays blocked until this statement is ticked (e.g. "Conferi o documento"). */
  acknowledge?: string;
  onClose: () => void;
  onConfirm: (reason: string) => void | Promise<void>;
}

export function ConfirmDialog({
  title,
  children,
  confirmLabel,
  danger,
  reasonLabel,
  acknowledge,
  onClose,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Modal
      title={title}
      submitLabel={confirmLabel}
      danger={danger}
      onClose={onClose}
      onSubmit={(data) => {
        const reason = String(data.get("reason") ?? "").trim();
        if (reasonLabel && !reason) throw new Error("Informe o motivo");
        if (acknowledge && data.get("acknowledge") !== "on") throw new Error("Marque a confirmação para continuar");
        return onConfirm(reason);
      }}
    >
      {children}
      {acknowledge && (
        <label className={styles.acknowledge}>
          <input type="checkbox" name="acknowledge" />
          <span>{acknowledge}</span>
        </label>
      )}
      {reasonLabel && <FormField label={reasonLabel}>{(id) => <Textarea id={id} name="reason" />}</FormField>}
    </Modal>
  );
}
