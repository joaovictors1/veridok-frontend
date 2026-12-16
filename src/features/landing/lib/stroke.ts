/**
 * Stroke capture and reading for the "Escreva e veja" section.
 * Everything here runs in the visitor's browser: nothing is sent or stored.
 * The readings are a demonstration of what an examiner looks at, not an exam.
 */

export interface StrokePoint {
  x: number;
  y: number;
  /** milliseconds since the first point of the writing */
  t: number;
  /** 0–1 when the pointer reports it (pen), otherwise 0.5 */
  p: number;
}

export type Stroke = StrokePoint[];

export interface Writing {
  strokes: Stroke[];
  /** the box the points were captured in, so the replay can scale them */
  width: number;
  height: number;
  /** true only when a pen reported varying pressure */
  pressure: boolean;
}

export interface Reading {
  durationMs: number;
  penLifts: number;
  hesitations: number;
  rhythm: "constante" | "variável" | "irregular";
  /** degrees, positive when the writing leans right; null when there is too little vertical movement */
  slant: number | null;
  /** average pen pressure (0–1), or null when not measured */
  pressure: number | null;
}

/** A pause with the pen on the paper counts as a hesitation from this long. */
const HESITATION_MS = 150;
/** Below this speed (box diagonals per second) the pen is considered stopped. */
const STOPPED = 0.06;

const diagonal = (w: Writing) => Math.hypot(w.width, w.height) || 1;

/** Speed of each point (box diagonals per second), from the point before it. */
export function speeds(stroke: Stroke, diag: number): number[] {
  return stroke.map((pt, i) => {
    if (i === 0) return 0;
    const prev = stroke[i - 1];
    const dt = Math.max(pt.t - prev.t, 1) / 1000;
    return Math.hypot(pt.x - prev.x, pt.y - prev.y) / diag / dt;
  });
}

export function duration(w: Writing): number {
  const first = w.strokes[0]?.[0];
  const lastStroke = w.strokes[w.strokes.length - 1];
  const last = lastStroke?.[lastStroke.length - 1];
  return first && last ? last.t - first.t : 0;
}

export function analyze(w: Writing): Reading {
  const diag = diagonal(w);
  const strokes = w.strokes.filter((s) => s.length > 1);

  let hesitations = 0;
  const moving: number[] = [];
  let slantSum = 0;
  let slantWeight = 0;
  let pressureSum = 0;
  let pressureCount = 0;

  for (const stroke of strokes) {
    const v = speeds(stroke, diag);
    let stopStart: number | null = null;
    for (let i = 1; i < stroke.length; i++) {
      if (v[i] < STOPPED) {
        stopStart ??= stroke[i - 1].t;
      } else {
        if (stopStart !== null && stroke[i - 1].t - stopStart >= HESITATION_MS) hesitations++;
        stopStart = null;
        moving.push(v[i]);
      }
    }
    // a stop at the very end of a stroke is the pen lifting, not a hesitation

    // slant from the mostly vertical parts of the stroke, over a short window
    for (let i = 3; i < stroke.length; i += 2) {
      const dx = stroke[i].x - stroke[i - 3].x;
      const dy = stroke[i].y - stroke[i - 3].y;
      const len = Math.hypot(dx, dy);
      if (len < diag * 0.01 || Math.abs(dy) < Math.abs(dx) * 1.5) continue;
      slantSum += ((Math.atan(-dx / dy) * 180) / Math.PI) * len;
      slantWeight += len;
    }

    for (const pt of stroke) {
      pressureSum += pt.p;
      pressureCount++;
    }
  }

  const mean = moving.reduce((a, b) => a + b, 0) / (moving.length || 1);
  const sd = Math.sqrt(moving.reduce((a, b) => a + (b - mean) ** 2, 0) / (moving.length || 1));
  const cv = mean ? sd / mean : 0;

  return {
    durationMs: duration(w),
    penLifts: Math.max(strokes.length - 1, 0),
    hesitations,
    rhythm: cv < 0.55 ? "constante" : cv < 0.9 ? "variável" : "irregular",
    slant: slantWeight > diag * 0.08 ? Math.round(slantSum / slantWeight) : null,
    pressure: w.pressure && pressureCount ? Math.round((pressureSum / pressureCount) * 100) / 100 : null,
  };
}

export function describeSlant(slant: number | null): string {
  if (slant === null) return "Pouco traço vertical para medir";
  if (Math.abs(slant) < 5) return "Praticamente vertical";
  return `${slant > 0 ? "À direita" : "À esquerda"}, cerca de ${Math.abs(slant)}°`;
}

export function formatSeconds(ms: number): string {
  return `${(ms / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;
}

/** Speed profile over time in equal buckets (0 while the pen is lifted), for the timeline. */
export function speedProfile(w: Writing, buckets: number): number[] {
  const total = duration(w) || 1;
  const t0 = w.strokes[0]?.[0]?.t ?? 0;
  const diag = diagonal(w);
  const sum = new Array<number>(buckets).fill(0);
  const count = new Array<number>(buckets).fill(0);
  for (const stroke of w.strokes) {
    const v = speeds(stroke, diag);
    stroke.forEach((pt, i) => {
      if (i === 0) return;
      const b = Math.min(buckets - 1, Math.floor(((pt.t - t0) / total) * buckets));
      sum[b] += v[i];
      count[b]++;
    });
  }
  const profile = sum.map((s, i) => (count[i] ? s / count[i] : 0));
  const max = Math.max(...profile, 0.0001);
  return profile.map((v) => v / max);
}

/* ---------- The example: a fictitious signature, written fluently ---------- */

type Pt = readonly [number, number];

function catmullRom(points: readonly Pt[], steps: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 *
          (2 * p1[0] +
            (-p0[0] + p2[0]) * t +
            (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
            (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 *
          (2 * p1[1] +
            (-p0[1] + p2[1]) * t +
            (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
            (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

/** Timestamps a path the way a practised hand moves: fast on straights, slower in tight turns. */
function timePath(path: Pt[], start: number, speed: number): Stroke {
  const stroke: Stroke = [];
  const W = 4; // look a few samples back and ahead, so a turn reads as a turn
  let t = start;
  path.forEach((pt, i) => {
    if (i > 0) {
      const prev = path[i - 1];
      const back = path[Math.max(i - W, 0)];
      const ahead = path[Math.min(i + W, path.length - 1)];
      const a1 = Math.atan2(pt[1] - back[1], pt[0] - back[0]);
      const a2 = Math.atan2(ahead[1] - pt[1], ahead[0] - pt[0]);
      let turn = Math.abs(a2 - a1);
      if (turn > Math.PI) turn = 2 * Math.PI - turn;
      // fast through straights, slowest at the tops and bottoms of loops
      const local = speed * (0.22 + 0.78 * (1 - turn / Math.PI) ** 2.2);
      t += (Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) / local) * 1000;
    }
    stroke.push({ x: pt[0], y: pt[1], t: Math.round(t), p: 0.5 });
  });
  return stroke;
}

const SIGNATURE_MAIN: readonly Pt[] = [
  [90, 300],
  [150, 130],
  [205, 62],
  [222, 108],
  [178, 250],
  [152, 322],
  [180, 300],
  [232, 205],
  [268, 192],
  [284, 242],
  [302, 214],
  [330, 182],
  [350, 238],
  [376, 200],
  [402, 168],
  [420, 232],
  [446, 196],
  [474, 150],
  [522, 88],
  [544, 118],
  [508, 250],
  [492, 302],
  [522, 262],
  [572, 202],
  [600, 214],
  [616, 252],
  [652, 206],
  [702, 172],
  [770, 166],
  [862, 176],
  [936, 158],
];
const SIGNATURE_BAR: readonly Pt[] = [
  [440, 146],
  [530, 134],
  [640, 124],
  [726, 120],
];

/** The example writing (fictitious), in a 1000 × 400 box. */
export function exampleWriting(): Writing {
  const main = timePath(catmullRom(SIGNATURE_MAIN, 10), 0, 1250);
  const lift = main[main.length - 1].t + 260;
  const bar = timePath(catmullRom(SIGNATURE_BAR, 10), lift, 1400);
  return { strokes: [main, bar], width: 1000, height: 400, pressure: false };
}
