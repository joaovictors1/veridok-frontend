"use client";

import { useEffect, useRef, useState } from "react";
import type { UploadStep } from "../api/upload-file";
import styles from "./upload-progress.module.css";

/** The step of the upload a dialog is waiting for. Closing the dialog stops it; sending the file again continues it. */
export function useUploadStep() {
  const [step, setStep] = useState<UploadStep | null>(null);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  const signal = () => {
    controller.current = new AbortController();
    return controller.current.signal;
  };
  return { step, onStep: setStep, signal };
}

const percentOf = (step: UploadStep) =>
  step.step === "hashing" ? 0 : step.step === "checking" ? 100 : Math.round(step.fraction * 100);

function labelOf(step: UploadStep): string {
  if (step.step === "hashing") return "Calculando a impressão digital do arquivo…";
  if (step.step === "checking") return "Conferindo se chegou idêntico…";
  return `Enviando… ${percentOf(step)}%`;
}

export function UploadProgress({ step }: { step: UploadStep | null }) {
  if (!step) return null;
  return (
    <div className={styles.progress}>
      <progress max={100} value={percentOf(step)} aria-label="Envio do arquivo" />
      <span aria-live="polite">{labelOf(step)}</span>
    </div>
  );
}
