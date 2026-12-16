"use client";

import { Eraser, Pause, PenLine, Play, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type PointerEvent } from "react";
import { useSafeReducedMotion } from "@/components/motion";
import {
  analyze,
  describeSlant,
  duration,
  exampleWriting,
  formatSeconds,
  speedProfile,
  speeds,
  type Stroke,
  type Writing,
} from "../lib/stroke";
import { RevealLines } from "./reveal-lines";
import shared from "./shared.module.css";
import styles from "./trace-bench.module.css";

type Mode = "example" | "writing" | "mine";

const BUCKETS = 120;
const EXAMPLE = exampleWriting();

/** Fits the writing's box into the canvas, centred, with a margin. */
function fit(w: Writing, cw: number, ch: number) {
  const pad = Math.min(cw, ch) * 0.08;
  const s = Math.min((cw - pad * 2) / w.width, (ch - pad * 2) / w.height);
  return { s, ox: (cw - w.width * s) / 2, oy: (ch - w.height * s) / 2 };
}

/** Draws the writing up to time t: slower hand, wider line; pen lifts ringed. */
function draw(canvas: HTMLCanvasElement, w: Writing, t: number, tip: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = window.devicePixelRatio || 1;
  const cw = canvas.width / dpr;
  const ch = canvas.height / dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cw, ch);
  const css = getComputedStyle(canvas);
  const ink = css.getPropertyValue("--pen").trim() || "#16224f";
  const mark = css.getPropertyValue("--mark").trim() || "#5a6478";
  const { s, ox, oy } = fit(w, cw, ch);
  const diag = Math.hypot(w.width, w.height);
  const base = Math.max(1.4, Math.min(cw, ch) * 0.011);

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  let tipAt: [number, number] | null = null;

  w.strokes.forEach((stroke, si) => {
    const v = speeds(stroke, diag);
    for (let i = 1; i < stroke.length; i++) {
      if (stroke[i].t > t) break;
      const a = stroke[i - 1];
      const b = stroke[i];
      const slow = 1 - Math.min(v[i] / 1.4, 1);
      ctx.strokeStyle = ink;
      ctx.lineWidth = base * (0.55 + slow * 1.15) * (0.7 + b.p * 0.6);
      ctx.beginPath();
      ctx.moveTo(ox + a.x * s, oy + a.y * s);
      ctx.lineTo(ox + b.x * s, oy + b.y * s);
      ctx.stroke();
      tipAt = [ox + b.x * s, oy + b.y * s];
    }
    const end = stroke[stroke.length - 1];
    if (end && end.t <= t && si < w.strokes.length - 1) {
      ctx.strokeStyle = mark;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(ox + end.x * s, oy + end.y * s, base * 2.6, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  if (tip && tipAt) {
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(tipAt[0], tipAt[1], base * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function profilePath(profile: number[]) {
  const step = BUCKETS / profile.length;
  const pts = profile.map((v, i) => `${(i * step + step / 2).toFixed(2)},${(40 - v * 34).toFixed(2)}`);
  return `M0,40 L${pts.join(" L")} L${BUCKETS},40 Z`;
}

/** "Escreva e veja": the visitor writes, the page replays the gesture and reads it the way an examiner would. */
export function TraceBench() {
  const uid = useId();
  const reduce = useSafeReducedMotion();
  const [mode, setMode] = useState<Mode>("example");
  const [writing, setWriting] = useState<Writing>(EXAMPLE);
  const [playing, setPlaying] = useState(false);
  const [hasInk, setHasInk] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rangeRef = useRef<HTMLInputElement | null>(null);
  const playedRef = useRef<SVGRectElement | null>(null);
  const headRef = useRef<SVGLineElement | null>(null);
  const timeRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const autoplayed = useRef(false);
  const capture = useRef<{ strokes: Stroke[]; t0: number | null; pen: boolean; pressures: number[] }>({
    strokes: [],
    t0: null,
    pen: false,
    pressures: [],
  });

  const total = useMemo(() => duration(writing), [writing]);
  const reading = useMemo(() => (mode === "writing" ? null : analyze(writing)), [mode, writing]);
  const profile = useMemo(() => profilePath(speedProfile(writing, BUCKETS)), [writing]);

  /** Moves the playhead without React state: canvas, timeline and range follow. */
  const seek = useCallback(
    (t: number, tip = false) => {
      timeRef.current = t;
      const canvas = canvasRef.current;
      if (canvas) draw(canvas, writing, t, tip);
      const progress = total ? Math.min(Math.max(t / total, 0), 1) : 1;
      playedRef.current?.setAttribute("width", String(progress * BUCKETS));
      headRef.current?.setAttribute("x1", String(progress * BUCKETS));
      headRef.current?.setAttribute("x2", String(progress * BUCKETS));
      const range = rangeRef.current;
      if (range) {
        range.value = String(Math.round(progress * 1000));
        range.setAttribute("aria-valuetext", `${formatSeconds(Math.min(t, total))} de ${formatSeconds(total)}`);
      }
    },
    [writing, total],
  );

  const stop = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setPlaying(false);
  }, []);

  const play = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    if (timeRef.current >= total) timeRef.current = 0;
    setPlaying(true);
    let last = performance.now();
    const tick = (now: number) => {
      const t = timeRef.current + (now - last);
      last = now;
      if (t >= total) {
        seek(total);
        rafRef.current = null;
        setPlaying(false);
        return;
      }
      seek(t, true);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [seek, total]);

  // Keep the canvas sharp at its rendered size; redraw at the current time.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(entry.contentRect.width * dpr);
      canvas.height = Math.round(entry.contentRect.height * dpr);
      if (mode !== "writing") seek(timeRef.current);
      else draw(canvas, liveWriting(canvas), Infinity, false);
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [mode, seek]);

  // A new writing to show: start from the end with reduced motion, from the start otherwise.
  useEffect(() => {
    if (mode === "writing") return;
    seek(reduce ? total : 0);
    // the visitor's own writing replays right away; the frame callback keeps setState out of the effect body
    const id = mode === "mine" && !reduce ? requestAnimationFrame(() => play()) : null;
    return () => {
      if (id !== null) cancelAnimationFrame(id);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [mode, writing, reduce, total, seek, play]);

  // The example plays once, the first time the bench comes into view.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduce || mode !== "example" || autoplayed.current || typeof IntersectionObserver === "undefined")
      return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !autoplayed.current) {
          autoplayed.current = true;
          play();
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(canvas);
    return () => io.disconnect();
  }, [mode, reduce, play]);

  function liveWriting(canvas: HTMLCanvasElement): Writing {
    const rect = canvas.getBoundingClientRect();
    const { strokes, pen, pressures } = capture.current;
    const varies = pressures.length > 1 && Math.max(...pressures) - Math.min(...pressures) > 0.05;
    return { strokes, width: rect.width || 1, height: rect.height || 1, pressure: pen && varies };
  }

  function startWriting() {
    stop();
    capture.current = { strokes: [], t0: null, pen: false, pressures: [] };
    setHasInk(false);
    setMode("writing");
    requestAnimationFrame(() => {
      const canvas = canvasRef.current;
      if (canvas) draw(canvas, liveWriting(canvas), Infinity, false);
    });
  }

  function addPoint(e: PointerEvent<HTMLCanvasElement>, stroke: Stroke) {
    const rect = e.currentTarget.getBoundingClientRect();
    const cap = capture.current;
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const ev of events.length ? events : [e.nativeEvent]) {
      cap.t0 ??= ev.timeStamp;
      const p = ev.pointerType === "pen" ? ev.pressure : 0.5;
      if (ev.pointerType === "pen") {
        cap.pen = true;
        cap.pressures.push(p);
      }
      stroke.push({ x: ev.clientX - rect.left, y: ev.clientY - rect.top, t: ev.timeStamp - cap.t0, p });
    }
  }

  const drawing = useRef(false);
  function onPointerDown(e: PointerEvent<HTMLCanvasElement>) {
    if (mode !== "writing" || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    drawing.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const stroke: Stroke = [];
    capture.current.strokes.push(stroke);
    addPoint(e, stroke);
  }
  function onPointerMove(e: PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const strokes = capture.current.strokes;
    addPoint(e, strokes[strokes.length - 1]);
    draw(e.currentTarget, liveWriting(e.currentTarget), Infinity, false);
    if (!hasInk && strokes.flat().length > 8) setHasInk(true);
  }
  function onPointerEnd(e: PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    drawing.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  }

  function showMine() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const live = liveWriting(canvas);
    const strokes = live.strokes.filter((s) => s.length > 1);
    if (!strokes.length) return;
    timeRef.current = 0;
    setWriting({ ...live, strokes });
    setMode("mine");
  }

  function showExample() {
    stop();
    timeRef.current = 0;
    setWriting(EXAMPLE);
    setMode("example");
  }

  const canvasLabel =
    mode === "writing"
      ? "Quadro para escrever com o dedo, a caneta ou o mouse"
      : mode === "mine"
        ? "Reprodução do seu traço, com a espessura indicando a velocidade da mão"
        : "Reprodução de uma assinatura fictícia de exemplo, com a espessura indicando a velocidade da mão";

  return (
    <section id="traco" className={`${shared.section} ${styles.section}`} aria-labelledby="trace-title">
      <div className={shared.container}>
        <div className={styles.head}>
          <RevealLines id="trace-title" className={shared.title}>
            O traço guarda o caminho da mão.
          </RevealLines>
          <p className={`${shared.lead} ${styles.lead}`}>
            Escreva o seu nome no quadro. A página repete o gesto e mostra o que um exame observa: tempo, ritmo,
            hesitações, levantamentos da caneta e inclinação.
          </p>
        </div>

        <div className={styles.bench}>
          <div className={styles.stageCol}>
            <div className={styles.stage} data-mode={mode}>
              <span className={styles.tag} aria-hidden="true">
                {mode === "example" ? "Exemplo · assinatura fictícia" : mode === "mine" ? "Seu traço" : "Quadro"}
              </span>
              <canvas
                ref={canvasRef}
                className={styles.canvas}
                role="img"
                aria-label={canvasLabel}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerEnd}
                onPointerCancel={onPointerEnd}
                onLostPointerCapture={() => {
                  drawing.current = false;
                }}
              />
              {mode === "writing" && !hasInk && (
                <span className={styles.prompt} aria-hidden="true">
                  Escreva aqui
                </span>
              )}
              {mode === "writing" && <span className={styles.baseline} aria-hidden="true" />}
            </div>

            {mode !== "writing" && (
              <div className={styles.transport}>
                <button
                  type="button"
                  className={styles.play}
                  onClick={playing ? stop : play}
                  aria-label={playing ? "Pausar reprodução" : "Reproduzir o traço"}
                >
                  {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
                </button>
                <div className={styles.timeline}>
                  <svg viewBox={`0 0 ${BUCKETS} 40`} preserveAspectRatio="none" aria-hidden="true">
                    <defs>
                      <clipPath id={`${uid}-played`}>
                        <rect ref={playedRef} x="0" y="0" width="0" height="40" />
                      </clipPath>
                    </defs>
                    <path d={profile} className={styles.profile} />
                    <path d={profile} className={styles.profilePlayed} clipPath={`url(#${uid}-played)`} />
                    <line ref={headRef} x1="0" x2="0" y1="0" y2="40" className={styles.playhead} />
                  </svg>
                  <input
                    ref={rangeRef}
                    type="range"
                    min={0}
                    max={1000}
                    step={1}
                    defaultValue={0}
                    className={styles.range}
                    aria-label="Posição na reprodução do traço"
                    onPointerDown={stop}
                    onKeyDown={stop}
                    onInput={(e) => seek((Number(e.currentTarget.value) / 1000) * total)}
                  />
                </div>
                <span className={styles.clock}>{formatSeconds(total)}</span>
              </div>
            )}
            {mode !== "writing" && (
              <p className={styles.legend}>
                A curva é a velocidade da mão; onde ela cai a zero, a caneta saiu do papel. No quadro, traço mais grosso
                quer dizer mão mais lenta.
              </p>
            )}

            <div className={styles.actions}>
              {mode === "writing" ? (
                <>
                  <button
                    type="button"
                    className={`${shared.btn} ${shared.btnPrimary}`}
                    onClick={showMine}
                    disabled={!hasInk}
                  >
                    Ver o que o traço mostra
                  </button>
                  <button type="button" className={`${shared.btn} ${shared.btnOutline}`} onClick={startWriting}>
                    <Eraser size={18} aria-hidden="true" />
                    Limpar
                  </button>
                  <button type="button" className={styles.textBtn} onClick={showExample}>
                    Voltar ao exemplo
                  </button>
                </>
              ) : (
                <>
                  <button type="button" className={`${shared.btn} ${shared.btnPrimary}`} onClick={startWriting}>
                    <PenLine size={18} aria-hidden="true" />
                    {mode === "mine" ? "Escrever de novo" : "Escrever no quadro"}
                  </button>
                  {mode === "mine" && (
                    <button type="button" className={styles.textBtn} onClick={showExample}>
                      <RotateCcw size={16} aria-hidden="true" />
                      Ver o exemplo
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          <aside className={styles.readings} aria-labelledby={`${uid}-readings`}>
            <h3 id={`${uid}-readings`} className={styles.readingsTitle}>
              {mode === "mine"
                ? "O que o seu traço mostra"
                : mode === "writing"
                  ? "Enquanto você escreve"
                  : "O que o exemplo mostra"}
            </h3>
            {reading ? (
              <dl className={styles.list} aria-live="polite">
                <div>
                  <dt>Tempo de escrita</dt>
                  <dd>{formatSeconds(reading.durationMs)}</dd>
                </div>
                <div>
                  <dt>Levantamentos da caneta</dt>
                  <dd>{reading.penLifts}</dd>
                </div>
                <div>
                  <dt>Hesitações</dt>
                  <dd>
                    {reading.hesitations}
                    <small>paradas com a caneta no papel</small>
                  </dd>
                </div>
                <div>
                  <dt>Ritmo</dt>
                  <dd className={styles.cap}>{reading.rhythm}</dd>
                </div>
                <div>
                  <dt>Inclinação</dt>
                  <dd>{describeSlant(reading.slant)}</dd>
                </div>
                <div>
                  <dt>Pressão</dt>
                  <dd>
                    {reading.pressure !== null ? (
                      `${reading.pressure.toLocaleString("pt-BR")} (de 0 a 1)`
                    ) : (
                      <>
                        Não medida
                        <small>mouse e dedo não registram pressão</small>
                      </>
                    )}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className={styles.waiting}>
                Escreva como faria num papel. Quando terminar, a página reproduz o seu gesto e mede o traço.
              </p>
            )}
            <p className={styles.note}>
              Num exame real, o perito compara o documento com padrões autênticos, sob luz e ampliação adequadas. Aqui é
              uma demonstração: o traço fica só neste aparelho, nada é enviado nem guardado.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
