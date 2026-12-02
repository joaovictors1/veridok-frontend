/**
 * Geometry for the "pen stroke" case timeline: a gently waving line through evenly spaced
 * stage centres. `done` runs from the first stage to the last reached one; `todo` continues
 * from there to the end. Deterministic for a given seed, always inside the box.
 */
export interface StrokePath {
  done: string;
  todo: string;
  point: { x: number; y: number } | null;
  xs: number[];
  /** The y of each stage centre, same order as `xs`. */
  ys: number[];
}

interface Options {
  steps: number;
  /** Stages reached (1-based count). 0 = none, steps = all. */
  reached: number;
  width: number;
  height: number;
  seed?: number;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

export function buildStrokePath({ steps, reached, width, height, seed = 1 }: Options): StrokePath {
  const cell = width / steps;
  const xs = Array.from({ length: steps }, (_, i) => cell / 2 + i * cell);
  const mid = height / 2;
  const amp = height * 0.3;
  // Small deterministic wobble per node, like a hand-drawn line.
  const ys = xs.map((_, i) => mid + Math.sin(i * 1.7 + seed) * amp * (i % 2 ? 0.6 : 1));

  const segment = (from: number, to: number) => {
    let d = "";
    for (let i = from; i < to; i++) {
      const x0 = xs[i];
      const x1 = xs[i + 1];
      const dx = (x1 - x0) / 2;
      d += ` C${r1(x0 + dx)} ${r1(ys[i])} ${r1(x1 - dx)} ${r1(ys[i + 1])} ${r1(x1)} ${r1(ys[i + 1])}`;
    }
    return d;
  };

  const last = Math.min(Math.max(reached, 0), steps);
  const done = last === 0 ? "" : `M${r1(xs[0])} ${r1(ys[0])}` + segment(0, last - 1);
  const startTodo = Math.max(last - 1, 0);
  const todo = last === steps ? "" : `M${r1(xs[startTodo])} ${r1(ys[startTodo])}` + segment(startTodo, steps - 1);
  const point = last === 0 || last === steps ? null : { x: xs[last - 1], y: ys[last - 1] };

  return { done, todo, point, xs, ys };
}
