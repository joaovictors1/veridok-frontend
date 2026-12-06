"use client";

import { Check } from "lucide-react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useRef, type PointerEvent } from "react";
import { useFinePointer, useSafeReducedMotion } from "@/components/motion";
import { SPRING_SOFT } from "@/components/motion/tokens";
import { tiltFromPointer } from "@/lib/pointer";
import { IMAGES } from "../content";
import { LandingPhoto } from "./landing-photo";
import styles from "./hero-lamina.module.css";

const TICKS = Array.from({ length: 41 });

/**
 * The hero photograph treated as an exam sheet: annotation lines draw themselves over the loupe,
 * labelled marks, crop corners, a measuring rule and two glass chips from the client area.
 */
export function HeroLamina() {
  const fine = useFinePointer();
  const reduce = useSafeReducedMotion();
  const active = fine && !reduce;
  const ref = useRef<HTMLDivElement | null>(null);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, SPRING_SOFT);
  const rotateY = useSpring(tiltY, SPRING_SOFT);

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!active || !ref.current) return;
    const t = tiltFromPointer(ref.current.getBoundingClientRect(), e.clientX, e.clientY, 6);
    // tiltFromPointer's rotateX already leans the near edge toward the viewer; rotateY is mirrored to match.
    tiltX.set(t.rotateX);
    tiltY.set(-t.rotateY);
  };
  const onPointerLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={styles.lamina}
      style={active ? { rotateX, rotateY, transformPerspective: 1100 } : undefined}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <LandingPhoto
        src={IMAGES.hero}
        alt="Assinatura em tinta azul ampliada por uma lupa de aro dourado sobre papel de algodão, com marcações de exame."
        priority
        sizes="(min-width: 62rem) 45vw, 100vw"
        position="72% 50%"
        className={styles.photo}
      />
      <svg className={styles.ann} viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true">
        <circle className={styles.draw} cx="250" cy="215" r="92" style={{ animationDelay: "900ms" }} />
        <path className={styles.draw} d="M325 160 L372 112 L400 112" style={{ animationDelay: "1300ms" }} />
        <path className={styles.draw} d="M180 280 L120 352 L60 352" style={{ animationDelay: "1450ms" }} />
        <path className={styles.draw} d="M318 262 L352 300 L400 300" style={{ animationDelay: "1600ms" }} />
      </svg>

      <span
        className={styles.tag}
        style={{ right: "-1.75rem", top: "16%", animationDelay: "1700ms" }}
        aria-hidden="true"
      >
        <i />
        Traço
      </span>
      <span className={styles.tag} style={{ left: "-2.1rem", top: "66%", animationDelay: "1850ms" }} aria-hidden="true">
        <i />
        Pressão
      </span>
      <span
        className={styles.tag}
        style={{ right: "-1.9rem", top: "56%", animationDelay: "2000ms" }}
        aria-hidden="true"
      >
        <i />
        Ritmo
      </span>

      <span className={`${styles.crop} ${styles.tl}`} aria-hidden="true" />
      <span className={`${styles.crop} ${styles.tr}`} aria-hidden="true" />
      <span className={`${styles.crop} ${styles.bl}`} aria-hidden="true" />
      <span className={`${styles.crop} ${styles.br}`} aria-hidden="true" />

      <div className={`${styles.chip} ${styles.chipCase}`} aria-hidden="true">
        <small>Caso VD-1042</small>
        <span className={styles.row}>
          <span className={styles.pulse} />
          Em exame · etapa 5 de 7
        </span>
      </div>
      <div className={`${styles.chip} ${styles.chipFile}`} aria-hidden="true">
        <small>documento_questionado.pdf</small>
        <span className={styles.row}>
          <span className={styles.hash}>806e…c358</span>
          <span className={styles.ok}>
            <Check size={12} className="inline-icon" aria-hidden="true" /> íntegro
          </span>
        </span>
      </div>

      <div className={styles.rule} aria-hidden="true">
        {TICKS.map((_, i) => (
          <span key={i} />
        ))}
      </div>
    </motion.div>
  );
}
