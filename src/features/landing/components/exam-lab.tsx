"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useSafeReducedMotion } from "@/components/motion";
import { IMAGES } from "../content";
import { SIGNATURE } from "../data/signature";
import { drawInk, inkDuration, smoothStrokes, writingProgress } from "../lib/signature-ink";
import { createRakingLight, lightsTrace, sideOf, type Lamp, type LightSide, type Trace } from "../lib/raking-light";
import { LandingPhoto } from "./landing-photo";
import { RevealLines } from "./reveal-lines";
import shared from "./shared.module.css";
import styles from "./exam-lab.module.css";

/** The three traces in this photograph, placed on the strokes that show them. */
const TRACES: (Trace & { title: string; text: string })[] = [
  {
    key: "pressure",
    x: 0.545,
    y: 0.5,
    from: Math.PI,
    title: "Sulco de pressão",
    text: "No traço descendente, a caneta afundou o papel.",
  },
  {
    key: "restart",
    x: 0.43,
    y: 0.435,
    from: -Math.PI / 2,
    title: "Retomada",
    text: "Na ligação entre duas letras, a mão parou e recomeçou o traço.",
  },
  {
    key: "finish",
    x: 0.91,
    y: 0.463,
    from: 0,
    title: "Remate",
    text: "O fim do traço afina quando a caneta sai em movimento.",
  },
];

/** Where the direction buttons put the lamp: low beside the stroke, on that side. */
const SIDES: Record<LightSide, Lamp> = {
  esquerda: { x: 0.12, y: 0.5 },
  cima: { x: 0.52, y: 0.12 },
  direita: { x: 0.99, y: 0.46 },
  baixo: { x: 0.5, y: 0.92 },
};
const SIDE_LABEL: Record<LightSide, string> = {
  esquerda: "da esquerda",
  cima: "de cima",
  direita: "da direita",
  baixo: "de baixo",
};
/** Holding the light on a trace this long reveals it. */
const HOLD_MS = 600;
/** The signature as it was written over the photo, smoothed for drawing. */
const INK = smoothStrokes(SIGNATURE);
const INK_END = inkDuration(INK);

/** writing: the signature writes itself as the page scrolls; signed: the ink settles into the photo; lit: the lamp is on */
type Phase = "writing" | "signed" | "lit";

/** "Segure a luz": the visitor moves a raking lamp around the sheet and finds three traces of the hand. */
export function ExamLab() {
  const uid = useId();
  const reduce = useSafeReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inkRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<Phase>("writing");
  const phaseRef = useRef<Phase>("writing");
  const skipRef = useRef<() => void>(() => {});
  const target = useRef<Lamp>({ ...SIDES.esquerda });
  const lamp = useRef<Lamp>({ ...SIDES.esquerda });
  const held = useRef(TRACES.map(() => 0));
  const touring = useRef(false);
  const [found, setFound] = useState<boolean[]>(() => TRACES.map(() => false));
  const [side, setSide] = useState<LightSide>("esquerda");
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const foundRef = useRef(found);
  const wakeRef = useRef<() => void>(() => {});
  useEffect(() => {
    foundRef.current = found;
  }, [found]);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  // The opening: the signature writes itself, stroke by stroke in the rhythm of the hand, as the sheet scrolls in.
  useEffect(() => {
    const stage = stageRef.current;
    const ink = inkRef.current;
    if (!stage || !ink) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = ink.getContext("2d");
    } catch {
      ctx = null;
    }
    let raf = 0;
    let shown = 0;
    let goal = 0;
    let last = performance.now();
    let done = false;
    let settle = 0;
    // the ink is the photograph's own, uncovered along the pen's path
    const photo = new Image();
    let photoReady = false;
    photo.src = IMAGES.examA;

    const paint = (t: number) => {
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = ink.clientWidth;
      const h = ink.clientHeight;
      if (ink.width !== Math.round(w * dpr) || ink.height !== Math.round(h * dpr)) {
        ink.width = Math.round(w * dpr);
        ink.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawInk(ctx, w, h, INK, t, t < INK_END, photoReady ? photo : undefined);
    };
    const finish = (instant: boolean) => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      paint(INK_END);
      if (instant) {
        setPhase("lit");
        return;
      }
      setPhase("signed");
      // the ink settles into the photograph, then the room goes dark and the lamp comes on
      settle = window.setTimeout(() => setPhase("lit"), 1100);
    };
    skipRef.current = () => finish(true);

    const frame = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      shown += (goal - shown) * (1 - Math.exp(-dt / 220));
      if (Math.abs(goal - shown) < 4) shown = goal;
      paint(shown);
      if (shown >= INK_END - 1) return finish(false);
      raf = shown !== goal ? requestAnimationFrame(frame) : 0;
    };
    const measure = () => {
      const r = stage.getBoundingClientRect();
      // the writing only moves forward: scrolling back up does not erase it
      goal = Math.max(goal, writingProgress(r.top, window.innerHeight) * INK_END);
    };
    function onScroll() {
      measure();
      if (!raf && !done) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    if (reduce || !ctx) {
      raf = requestAnimationFrame(() => finish(true));
      return () => cancelAnimationFrame(raf);
    }
    Promise.resolve()
      .then(() => photo.decode())
      .then(() => {
        photoReady = true;
        if (!done) paint(shown);
      })
      .catch(() => {});
    measure();
    // arriving straight at the section (a link to #exame, a reload further down): no writing to watch
    if (goal >= INK_END) {
      raf = requestAnimationFrame(() => finish(true));
    } else {
      paint(0);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      onScroll();
    }
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduce]);

  // Once, when the lamp comes on: it sweeps around the sheet to show it is alive, then rests on the left.
  useEffect(() => {
    if (phase !== "lit" || reduce) return;
    touring.current = true;
    const path: Lamp[] = [SIDES.baixo, SIDES.direita, SIDES.cima, SIDES.esquerda];
    const timers = path.map((p, i) =>
      window.setTimeout(
        () => {
          if (!touring.current) return;
          target.current = { ...p };
          if (i === path.length - 1) window.setTimeout(() => (touring.current = false), 700);
          wakeRef.current();
        },
        500 + i * 650,
      ),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [phase, reduce]);

  // The renderer: one frame loop that eases the lamp, draws, and checks the traces; idle when nothing moves.
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    let disposed = false;
    let raf = 0;
    let visible = false;
    let last = performance.now();
    let light: ReturnType<typeof createRakingLight> = null;

    const loop = (now: number) => {
      // both the easing and the hold on a trace follow real time, so a slow device is not penalised
      const elapsed = Math.min(now - last, 250);
      last = now;
      const ease = reduce ? 1 : 1 - Math.pow(0.001, elapsed / 1000);
      lamp.current = {
        x: lamp.current.x + (target.current.x - lamp.current.x) * ease,
        y: lamp.current.y + (target.current.y - lamp.current.y) * ease,
      };
      light?.setLamp(lamp.current);
      if (!touring.current && phaseRef.current === "lit") {
        TRACES.forEach((trace, i) => {
          if (foundRef.current[i]) return;
          held.current[i] = lightsTrace(lamp.current, trace) ? held.current[i] + elapsed : 0;
          if (held.current[i] > HOLD_MS) setFound((current) => current.map((f, j) => (j === i ? true : f)));
        });
      }
      const moving = Math.hypot(target.current.x - lamp.current.x, target.current.y - lamp.current.y) > 0.001;
      const checking = held.current.some((h, i) => h > 0 && !foundRef.current[i]);
      raf = visible && (moving || checking || touring.current) ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => {
      if (!raf && visible) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    wakeRef.current = wake;

    const image = new Image();
    image.src = IMAGES.examA;
    Promise.resolve()
      .then(() => image.decode())
      .then(() => {
        if (disposed) return;
        light = createRakingLight(canvas, image);
        setWebgl(Boolean(light));
        light?.resize();
        wake();
      })
      .catch(() => setWebgl(false));

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => light?.resize()) : null;
    ro?.observe(canvas);
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              visible = entry.isIntersecting;
              wake();
            },
            { threshold: 0.35 },
          )
        : null;
    io?.observe(stage);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      light?.dispose();
    };
  }, [reduce]);

  function moveLamp(next: Lamp) {
    // any hand on the sheet before the writing ends skips straight to the lamp
    if (phaseRef.current !== "lit") skipRef.current();
    target.current = next;
    touring.current = false;
    setSide(sideOf(next));
    wakeRef.current();
  }

  function fromPointer(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    moveLamp({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
  }
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    // a mouse moves the light by hovering; a finger or pen while touching
    if (e.pointerType === "mouse" || e.buttons) fromPointer(e);
  }
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }[e.key];
    if (!step) return;
    e.preventDefault();
    const clamp = (v: number) => Math.min(1.05, Math.max(-0.05, v));
    moveLamp({ x: clamp(target.current.x + step[0]), y: clamp(target.current.y + step[1]) });
  }

  const count = found.filter(Boolean).length;
  const fallback = webgl === false;
  const shown = fallback ? TRACES.map(() => true) : found;

  return (
    <section id="exame" className={`${shared.section} ${styles.section}`} aria-labelledby="exam-title">
      <div className={`${shared.container} ${styles.grid}`}>
        <div className={styles.text}>
          <RevealLines id="exam-title" className={shared.title}>
            Segure a luz. Encontre o que o olho não vê.
          </RevealLines>
          <p className={`${shared.lead} ${styles.lead}`}>
            {fallback
              ? "Sob luz rasante, rente ao papel, o relevo do traço ganha sombra e revela vestígios que a luz comum esconde."
              : "Leve a luz ao redor da folha. Rente ao papel, ela dá sombra ao relevo do traço. Há três vestígios nesta assinatura."}
          </p>

          <ol className={styles.traces} aria-label="Vestígios">
            {TRACES.map((trace, i) => (
              <li key={trace.key} data-found={shown[i]}>
                <span className={styles.num} aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  <strong>{trace.title}.</strong> {shown[i] ? trace.text : "Ainda escondido."}
                </span>
              </li>
            ))}
          </ol>

          {!fallback && (
            <>
              <p className={styles.count} aria-live="polite">
                {count === TRACES.length
                  ? "Os três vestígios encontrados."
                  : `Vestígios encontrados: ${count} de ${TRACES.length}`}
              </p>
              <div className={styles.sides} role="group" aria-labelledby={`${uid}-sides`}>
                <span id={`${uid}-sides`} className={styles.sidesLabel}>
                  Luz vinda
                </span>
                {(Object.keys(SIDES) as LightSide[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={styles.side}
                    aria-pressed={side === s}
                    onClick={() => moveLamp({ ...SIDES[s] })}
                  >
                    {SIDE_LABEL[s].replace(/^d[ae] /, "")}
                  </button>
                ))}
              </div>
              <p className={styles.after}>
                {count === TRACES.length
                  ? "É o que a luz rasante faz num exame: revela o relevo que a luz comum esconde."
                  : "Cada vestígio aparece com a luz vindo de um lado. Segure a luz sobre ele por um instante."}
              </p>
            </>
          )}
        </div>

        <div className={styles.stageCol}>
          <div
            ref={stageRef}
            className={styles.stage}
            data-ready={webgl === true}
            data-phase={phase}
            tabIndex={fallback ? undefined : 0}
            role={fallback ? undefined : "application"}
            aria-roledescription={fallback ? undefined : "lanterna"}
            aria-label={
              fallback
                ? undefined
                : `Assinatura sob luz rasante vinda ${SIDE_LABEL[side]}. Use as setas para mover a luz.`
            }
            onPointerMove={onPointerMove}
            onPointerDown={fromPointer}
            onKeyDown={onKeyDown}
          >
            <LandingPhoto
              src={IMAGES.examPaper}
              alt=""
              sizes="(min-width: 62rem) 45vw, 100vw"
              className={styles.paper}
            />
            <LandingPhoto
              src={fallback ? IMAGES.examB : IMAGES.examA}
              alt={
                fallback
                  ? "Assinatura em tinta azul sob luz rasante, com o relevo do traço visível."
                  : "Assinatura em tinta azul."
              }
              sizes="(min-width: 62rem) 45vw, 100vw"
              className={styles.photo}
            />
            <canvas ref={inkRef} className={styles.ink} aria-hidden="true" />
            <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
            {!fallback && (
              <span className={styles.tag} aria-hidden="true">
                {phase === "lit" ? `Luz rasante · vinda ${SIDE_LABEL[side]}` : "Luz comum · a assinatura sendo escrita"}
              </span>
            )}
            {TRACES.map((trace, i) => (
              <span
                key={trace.key}
                className={styles.hot}
                data-found={shown[i]}
                style={{ left: `${trace.x * 100}%`, top: `${trace.y * 100}%` }}
                aria-hidden="true"
              >
                <span>{i + 1}</span>
              </span>
            ))}
          </div>
          <p className={styles.note}>
            {fallback
              ? "Fotografia da assinatura sob luz rasante."
              : "Assinatura fictícia. A escrita e o relevo são reconstruídos a partir da fotografia para demonstrar o princípio da luz rasante."}
          </p>
        </div>
      </div>
    </section>
  );
}
