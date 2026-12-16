/**
 * Draws the hand-written signature up to a moment in time, as ink on a 2D canvas.
 * The points come from a real capture (x, y on the photo, t in ms); between them the path is
 * smoothed with Catmull-Rom curves and the line thins where the hand moved fast.
 */

export type InkPoint = readonly [number, number, number];

/** Subdivides each stroke with Catmull-Rom curves; time is interpolated along with position. */
export function smoothStrokes(strokes: readonly (readonly InkPoint[])[], steps = 4): InkPoint[][] {
  return strokes.map((s) => {
    if (s.length < 3) return [...s];
    const out: InkPoint[] = [];
    for (let i = 0; i < s.length - 1; i++) {
      const p0 = s[Math.max(i - 1, 0)];
      const p1 = s[i];
      const p2 = s[i + 1];
      const p3 = s[Math.min(i + 2, s.length - 1)];
      for (let k = 0; k < steps; k++) {
        const u = k / steps;
        const u2 = u * u;
        const u3 = u2 * u;
        const cr = (a: number, b: number, c: number, d: number) =>
          0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
        out.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1]), p1[2] + (p2[2] - p1[2]) * u]);
      }
    }
    out.push(s[s.length - 1]);
    return out;
  });
}

/** When the last stroke ends, in ms. */
export function inkDuration(strokes: readonly (readonly InkPoint[])[]): number {
  const last = strokes[strokes.length - 1];
  return last ? last[last.length - 1][2] : 0;
}

/**
 * How far the writing should be, 0–1, from where the sheet sits in the viewport:
 * it starts as the sheet enters from below and finishes before it reaches the top third.
 */
export function writingProgress(top: number, viewport: number): number {
  return Math.min(1, Math.max(0, (viewport * 0.92 - top) / (viewport * 0.62)));
}

const INK = "rgba(28, 64, 172, 0.92)";

/** How wide the pen's path is opened over the photograph: a little wider than its thickest line. */
const REVEAL = 0.017;

/**
 * Draws every stroke up to time `t` (ms) on a canvas whose size is w × h CSS pixels.
 * With `photo`, the ink is the photograph's own: the pen's path is a mask that uncovers it, so the
 * line has the real thickness, colour and grain, and the last frame is the photo itself.
 * Without it (the photo not loaded yet), a drawn blue line stands in.
 */
export function drawInk(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  strokes: readonly (readonly InkPoint[])[],
  t: number,
  nib: boolean,
  photo?: CanvasImageSource,
) {
  ctx.clearRect(0, 0, w, h);
  if (photo) {
    ctx.globalCompositeOperation = "source-over";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = w * REVEAL;
    ctx.beginPath();
    for (const s of strokes) {
      if (s[0][2] > t) break;
      ctx.moveTo(s[0][0] * w, s[0][1] * h);
      for (let i = 1; i < s.length; i++) {
        const a = s[i - 1];
        const b = s[i];
        if (a[2] > t) break;
        const f = b[2] > t ? (t - a[2]) / Math.max(b[2] - a[2], 1) : 1;
        ctx.lineTo((a[0] + (b[0] - a[0]) * f) * w, (a[1] + (b[1] - a[1]) * f) * h);
      }
    }
    ctx.stroke();
    ctx.globalCompositeOperation = "source-in";
    ctx.drawImage(photo, 0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    return;
  }
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = INK;
  const base = w * 0.0068;
  let tip: [number, number] | null = null;
  for (const s of strokes) {
    if (s[0][2] > t) break;
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1];
      const b = s[i];
      if (a[2] > t) break;
      const f = b[2] > t ? (t - a[2]) / Math.max(b[2] - a[2], 1) : 1;
      const x = a[0] + (b[0] - a[0]) * f;
      const y = a[1] + (b[1] - a[1]) * f;
      const speed = Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(b[2] - a[2], 1);
      // fast strokes thin out, slow ones carry more ink
      ctx.lineWidth = base * (1.15 - 0.55 * Math.min(speed / 0.0007, 1));
      ctx.beginPath();
      ctx.moveTo(a[0] * w, a[1] * h);
      ctx.lineTo(x * w, y * h);
      ctx.stroke();
      tip = [x * w, y * h];
    }
  }
  if (nib && tip) {
    ctx.fillStyle = "rgba(14, 40, 130, 1)";
    ctx.beginPath();
    ctx.arc(tip[0], tip[1], base * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
}
