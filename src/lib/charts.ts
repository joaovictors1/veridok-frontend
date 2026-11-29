/** Geometry and aggregation for the panels' small charts (SVG in a fixed viewBox). */

const r1 = (n: number) => Math.round(n * 10) / 10;

/** A polyline through the values across `width`; the largest value at `pad`, the smallest at height - pad. */
export function linePath(values: number[], width: number, height: number, pad = 2): string {
  if (values.length === 0) return "";
  const series = values.length === 1 ? [values[0], values[0]] : values;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const step = width / (series.length - 1);
  const y = (v: number) => (max === min ? height / 2 : pad + ((max - v) / (max - min)) * (height - pad * 2));
  return series.map((v, i) => `${i ? "L" : "M"}${r1(i * step)} ${r1(y(v))}`).join(" ");
}

/** The area under linePath, closed along the bottom edge. */
export function areaPath(values: number[], width: number, height: number, pad = 2): string {
  const line = linePath(values, width, height, pad);
  return line ? `${line} L${width} ${height} L0 ${height} Z` : "";
}

export interface BarRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Equal-width bars filling `width` with `gap` between them; the tallest reaches the full height. */
export function barRects(values: number[], width: number, height: number, gap = 8): BarRect[] {
  const n = values.length;
  if (n === 0) return [];
  const w = (width - gap * (n - 1)) / n;
  const max = Math.max(...values, 0);
  return values.map((v, i) => {
    const h = max > 0 ? (Math.max(v, 0) / max) * height : 0;
    return { x: r1(i * (w + gap)), y: r1(height - h), width: r1(w), height: r1(h) };
  });
}

/** [filled length, circumference] of a progress ring of radius r, the share clamped to 0..1. */
export function ringDash(value: number, max: number, r: number): [number, number] {
  const c = 2 * Math.PI * r;
  const share = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0;
  return [share * c, c];
}

/** Events per calendar day for the `days` days ending on `today` (YYYY-MM-DD), oldest first. */
export function dailyCounts(timestamps: string[], today: string, days: number): number[] {
  const end = new Date(`${today}T00:00:00Z`).getTime();
  const counts = new Array<number>(days).fill(0);
  for (const t of timestamps) {
    const day = new Date(`${t.slice(0, 10)}T00:00:00Z`).getTime();
    const back = Math.round((end - day) / 86_400_000);
    if (back >= 0 && back < days) counts[days - 1 - back] += 1;
  }
  return counts;
}

/** The `n` month keys (YYYY-MM) ending on the month of `today`, oldest first. */
export function monthKeys(today: string, n: number): string[] {
  const y = Number(today.slice(0, 4));
  const m = Number(today.slice(5, 7)) - 1;
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(y, m - (n - 1 - i), 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}

/** Total `amount` per month key. */
export function sumByMonth(rows: { date: string; amount: number }[], months: string[]): number[] {
  return months.map((key) => rows.filter((r) => r.date.startsWith(key)).reduce((s, r) => s + r.amount, 0));
}

/** Dates per 7-day week for the `weeks` weeks ending on `today`, oldest first. */
export function weeklyCounts(dates: string[], today: string, weeks: number): number[] {
  const days = dailyCounts(dates, today, weeks * 7);
  return Array.from({ length: weeks }, (_, w) => days.slice(w * 7, w * 7 + 7).reduce((s, n) => s + n, 0));
}
