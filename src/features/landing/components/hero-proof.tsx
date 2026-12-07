"use client";

import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { useSafeReducedMotion } from "@/components/motion";
import { CaseTrack } from "@/features/client/components/case-track";
import type { CaseRecord } from "@/types/domain";
import styles from "./hero-proof.module.css";

const DEMO_CASE = { id: "VD-1042", status: "examination" } as CaseRecord;

/** The photographic plate is decoration: it only paints once the file has actually loaded. */
function usePlate(src?: string) {
  const [loaded, setLoaded] = useState<string | null>(null);
  useEffect(() => {
    if (!src) return;
    let alive = true;
    const img = new Image();
    img.onload = () => {
      if (alive) setLoaded(src);
    };
    img.onerror = () => {
      if (alive) setLoaded(null);
    };
    img.src = src;
    return () => {
      alive = false;
    };
  }, [src]);
  return src && loaded === src ? loaded : null;
}

/** Real client-area UI (case track + a registered file with its hash) over a photographic plate. */
export function HeroProof({ plate }: { plate?: string }) {
  const reduce = useSafeReducedMotion();
  const plateSrc = usePlate(plate);
  const enter = (i: number) => (reduce ? undefined : { animationDelay: `${600 + i * 60}ms` });
  const cls = (base: string) => (reduce ? base : `${base} ${styles.rise}`);

  return (
    <div
      className={styles.proof}
      role="img"
      aria-label="Prévia ilustrativa da área do cliente: caso demonstrativo VD-1042 em exame, com arquivo registrado e íntegro."
    >
      {plateSrc && (
        <div
          data-plate
          className={styles.plate}
          style={{ backgroundImage: `url("${plateSrc}")` }}
          aria-hidden="true"
        />
      )}

      <div className={cls(styles.card)} style={enter(0)} aria-hidden="true">
        <div className={styles.head}>
          <small>Caso VD-1042</small>
          <span className={styles.stage}>Em exame · etapa 5 de 6</span>
        </div>
        <CaseTrack record={DEMO_CASE} share={false} idle />
      </div>

      <div className={cls(`${styles.card} ${styles.file}`)} style={enter(1)} aria-hidden="true">
        <small>documento_questionado.pdf</small>
        <span className={styles.row}>
          <span className={styles.hash}>806e…c358</span>
          <span className={styles.ok}>
            <Check size={12} className="inline-icon" aria-hidden="true" /> íntegro
          </span>
        </span>
      </div>

      <span className={styles.note} aria-hidden="true">
        Prévia ilustrativa · dados fictícios
      </span>
    </div>
  );
}
