"use client";

import {
  ArrowUpRight,
  Calculator,
  ChartNoAxesCombined,
  HardDrive,
  Leaf,
  Signature,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import { useFinePointer, useSafeReducedMotion } from "@/components/motion";
import { BrandShield } from "@/components/ui";
import type { AreaKey, PracticeArea, RequestedService } from "../content";
import { PRACTICE_AREAS, SPECIALTIES } from "../content";
import { AreaFx } from "./area-fx";
import styles from "./area-constellation.module.css";

export const AREA_ICONS: Record<AreaKey, LucideIcon> = {
  calculos: Calculator,
  documentos: Signature,
  medica: Stethoscope,
  digital: HardDrive,
  contabil: ChartNoAxesCombined,
  ambiental: Leaf,
};

/** How far each card drifts with the pointer: near cards move more than far ones. */
const DEPTH = [14, 8, 11, 18, 9, 13];
/** The spotlight walks from area to area, like a desk lamp moving across the bench. */
const SPOTLIGHT_MS = 3400;

interface AreaConstellationProps {
  onSelect: (service: RequestedService) => void;
}

/**
 * The "central de perícias": every practice area as a floating photo card around the brand shield.
 * One card at a time is in the spotlight (it opens its description); the walk pauses while the
 * visitor points at or focuses a card, and it never runs with reduced motion.
 */
export function AreaConstellation({ onSelect }: AreaConstellationProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const reduce = useSafeReducedMotion();
  const finePointer = useFinePointer();
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const hubRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const pulseRef = useRef<SVGPathElement>(null);
  const endRef = useRef<SVGCircleElement>(null);
  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  // The link from the central shield to the card in the spotlight follows the floating cards frame by frame,
  // but only while the hero is on screen and the desktop layout shows the shield.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let frame = 0;
    let visible = false;
    const draw = () => {
      const hub = hubRef.current;
      const card = host.querySelectorAll<HTMLElement>("li > button")[activeRef.current];
      if (hub && card && hub.offsetParent) {
        const h = host.getBoundingClientRect();
        const c = hub.getBoundingClientRect();
        const r = card.getBoundingClientRect();
        const hx = c.left + c.width / 2 - h.left;
        const hy = c.top + c.height / 2 - h.top;
        const right = r.left + r.width / 2 - h.left > hx;
        // Land on the card's inner edge, as close to the shield's height as the card allows.
        const tx = (right ? r.left : r.right) - h.left;
        const ty = Math.min(Math.max(hy, r.top - h.top + 28), r.bottom - h.top - 28);
        // Leave from the rim of the shield's halo, pointing at the card.
        const len = Math.hypot(tx - hx, ty - hy) || 1;
        const sx = hx + ((tx - hx) / len) * 46;
        const sy = hy + ((ty - hy) / len) * 46;
        const bend = (tx - sx) * 0.6;
        const d = `M${sx.toFixed(1)} ${sy.toFixed(1)}C${(sx + bend).toFixed(1)} ${sy.toFixed(1)} ${(tx - bend).toFixed(1)} ${ty.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`;
        lineRef.current?.setAttribute("d", d);
        pulseRef.current?.setAttribute("d", d);
        endRef.current?.setAttribute("cx", tx.toFixed(1));
        endRef.current?.setAttribute("cy", ty.toFixed(1));
      }
      if (visible && !reduce) frame = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    });
    io.observe(host);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reduce]);

  // Each new spotlight draws its link in from the shield.
  useEffect(() => {
    if (reduce) return;
    lineRef.current?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: 700,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    });
    endRef.current?.animate(
      [
        { opacity: 0, r: 0 },
        { opacity: 1, r: 3.5 },
      ],
      { duration: 300, delay: 550, fill: "backwards" },
    );
  }, [active, reduce]);

  useEffect(() => {
    if (reduce || held) return;
    const timer = window.setInterval(() => setActive((i) => (i + 1) % PRACTICE_AREAS.length), SPOTLIGHT_MS);
    return () => window.clearInterval(timer);
  }, [reduce, held]);

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const host = hostRef.current;
    if (reduce || !finePointer || !host) return;
    const box = host.getBoundingClientRect();
    host.style.setProperty("--mx", ((e.clientX - box.left) / box.width - 0.5).toFixed(3));
    host.style.setProperty("--my", ((e.clientY - box.top) / box.height - 0.5).toFixed(3));
  }
  function onPointerLeave() {
    hostRef.current?.style.setProperty("--mx", "0");
    hostRef.current?.style.setProperty("--my", "0");
    setHeld(false);
  }

  return (
    <div
      ref={hostRef}
      className={`${styles.host} ${reduce ? styles.still : ""}`}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <svg className={styles.link} aria-hidden="true">
        <path ref={lineRef} className={styles.linkLine} pathLength={1} />
        <path ref={pulseRef} className={styles.linkPulse} pathLength={1} />
        <circle ref={endRef} className={styles.linkEnd} r={3.5} />
      </svg>

      <div ref={hubRef} className={styles.hub} aria-hidden="true">
        <span className={styles.ring} />
        <span className={`${styles.ring} ${styles.ringOuter}`} />
        <BrandShield height={72} className={styles.hubShield} />
      </div>

      <p className={styles.caption}>
        <span className={styles.dot} aria-hidden="true" /> Central de perícias · {PRACTICE_AREAS.length} áreas ·{" "}
        {SPECIALTIES.length} especialidades
        <span className={styles.counter} aria-hidden="true">
          {String(active + 1).padStart(2, "0")} / {String(PRACTICE_AREAS.length).padStart(2, "0")}
        </span>
      </p>

      <ul className={styles.grid} aria-label="Áreas periciais da Veridok">
        {PRACTICE_AREAS.map((area, i) => (
          <li key={area.key} className={styles.slot} style={{ "--depth": DEPTH[i], "--i": i } as CSSProperties}>
            <AreaCard
              area={area}
              index={i}
              active={active === i}
              tilt={!reduce && finePointer}
              onHold={() => {
                setActive(i);
                setHeld(true);
              }}
              onRelease={() => setHeld(false)}
              onSelect={onSelect}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

interface AreaCardProps {
  area: PracticeArea;
  index: number;
  active: boolean;
  tilt: boolean;
  onHold: () => void;
  onRelease: () => void;
  onSelect: (service: RequestedService) => void;
}

function AreaCard({ area, index, active, tilt, onHold, onRelease, onSelect }: AreaCardProps) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const Icon = AREA_ICONS[area.key];

  function onMove(e: PointerEvent<HTMLButtonElement>) {
    const el = ref.current;
    if (!tilt || !el) return;
    const box = el.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    el.style.setProperty("--ry", `${((x - 0.5) * 10).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - y) * 10).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
  }
  function onLeave() {
    ref.current?.style.setProperty("--rx", "0deg");
    ref.current?.style.setProperty("--ry", "0deg");
  }

  return (
    <button
      ref={ref}
      type="button"
      className={styles.card}
      data-active={active ? "" : undefined}
      onClick={() => onSelect(area.specialties[0].key)}
      onPointerEnter={onHold}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onFocus={onHold}
      onBlur={onRelease}
    >
      <span className={styles.media} aria-hidden="true">
        {!failed && (
          <Image
            src={area.image}
            alt=""
            fill
            // The landscape photo covers a near-square card, so it is drawn about twice the card's width.
            sizes="(min-width: 56rem) 48vw, 150vw"
            quality={90}
            className={styles.img}
            style={{ objectPosition: area.position }}
            onError={() => setFailed(true)}
            priority={index < 2}
          />
        )}
      </span>
      <AreaFx area={area.key} active={active} />
      <span className={styles.glare} aria-hidden="true" />
      <span className={styles.top} aria-hidden="true">
        <span className={styles.icon}>
          <Icon size={16} strokeWidth={1.9} />
        </span>
      </span>
      <span className={styles.body}>
        <small className={styles.kicker}>{area.kicker}</small>
        <span className={styles.name}>{area.title}</span>
        <span className={styles.text}>
          <span>{area.text}</span>
        </span>
      </span>
      <span className={styles.go} aria-hidden="true">
        <ArrowUpRight size={16} />
      </span>
      <span className="sr-only">: solicitar análise</span>
    </button>
  );
}
