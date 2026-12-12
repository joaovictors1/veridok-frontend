"use client";

import { useEffect, useRef } from "react";
import type { PointerEvent } from "react";
import { useFinePointer, useSafeReducedMotion } from "@/components/motion";
import { IMAGES } from "../content";
import { LandingPhoto } from "./landing-photo";
import styles from "./manifesto.module.css";

/** Where the loupe rests when nobody is pointing at the photo (fractions of the frame). */
const REST = { x: 0.44, y: 0.58 };
/** Keeps the glass inside the frame. */
const clamp = (v: number) => Math.min(0.86, Math.max(0.14, v));

/**
 * The macro photograph with a working magnifier: the lens follows the pointer with a little lag,
 * like a hand-held glass, and shows the same photo 3× larger under its centre.
 * Without a fine pointer, or with reduced motion, the lens stays where it rests.
 */
export function MacroLoupe() {
  const frameRef = useRef<HTMLDivElement>(null);
  const target = useRef({ ...REST });
  const current = useRef({ ...REST });
  const frame = useRef(0);
  const reduce = useSafeReducedMotion();
  const finePointer = useFinePointer();
  const live = finePointer && !reduce;

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function paint() {
    const el = frameRef.current;
    if (!el) return;
    const c = current.current;
    const t = target.current;
    c.x += (t.x - c.x) * 0.18;
    c.y += (t.y - c.y) * 0.18;
    el.style.setProperty("--lx", c.x.toFixed(4));
    el.style.setProperty("--ly", c.y.toFixed(4));
    if (Math.abs(t.x - c.x) > 0.0005 || Math.abs(t.y - c.y) > 0.0005) {
      frame.current = requestAnimationFrame(paint);
    } else {
      frame.current = 0;
    }
  }
  function aim(x: number, y: number) {
    target.current = { x, y };
    if (!frame.current) frame.current = requestAnimationFrame(paint);
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!live) return;
    const box = e.currentTarget.getBoundingClientRect();
    aim(clamp((e.clientX - box.left) / box.width), clamp((e.clientY - box.top) / box.height));
  }

  return (
    <div
      ref={frameRef}
      className={`${styles.loupeFrame} ${live ? styles.loupeLive : ""}`}
      onPointerMove={onPointerMove}
      onPointerLeave={() => live && aim(REST.x, REST.y)}
    >
      <LandingPhoto
        src={IMAGES.stroke}
        alt="Macrofotografia de um traço de caneta azul atravessando as fibras do papel."
        sizes="(min-width: 62rem) 40vw, 100vw"
        className={styles.macroPhoto}
      />
      {/* A real magnifier: the same photograph, enlarged inside the lens */}
      <span className={styles.lens} aria-hidden="true">
        <LandingPhoto src={IMAGES.stroke} alt="" sizes="(min-width: 62rem) 120vw, 300vw" className={styles.lensPhoto} />
      </span>
    </div>
  );
}
