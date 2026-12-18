/** Reference "today" used across the demo data (matches the prototypes). */
export const TODAY = "2026-11-13";

export function formatCurrency(value: number): string {
  return (
    "R$ " +
    Number(value).toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

/** Currency without trailing ",00" — used in compact stat cards. */
export function formatCurrencyCompact(value: number): string {
  return formatCurrency(value).replace(",00", "");
}

export function formatDate(iso?: string | null, withTime = false): string {
  if (!iso) return "—";
  const [date, time] = iso.split("T");
  const [year, month, day] = date.split("-");
  let out = `${day}/${month}/${year}`;
  if (withTime && time) out += " " + (time.length === 5 ? `${time}:00` : time.slice(0, 8));
  return out;
}

export function formatDateTimeShort(iso: string): string {
  return formatDate(iso, true).slice(0, 16);
}

/** Current timestamp pinned to the demo date, keeping the real clock time. */
export function nowIso(): string {
  return TODAY + "T" + new Date().toTimeString().slice(0, 8);
}

export function addMinutes(iso: string, minutes: number): string {
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() + minutes);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(
    d.getMinutes(),
  )}:${p(d.getSeconds())}`;
}

export function maskDocument(doc: string): string {
  if (doc.includes("/")) return doc.slice(0, 3) + "***.***" + doc.slice(doc.indexOf("/"));
  return doc.slice(0, 4) + "***.***" + doc.slice(-3);
}

export function maskIp(ip: string, level: 1 | 2 = 2): string {
  const p = ip.split(".");
  return level === 2 ? `${p[0]}.**.**.${p[3]}` : `${p[0]}.${p[1]}.**.${p[3]}`;
}

export function maskEmail(email: string): string {
  return email.replace(/^(.).*(@.*)$/, "$1***$2");
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter((w) => /^[A-ZÀ-Ú]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}

export function shortHash(hash: string): string {
  return hash.slice(0, 4) + "…" + hash.slice(-4);
}

export function normalizeText(s: string | null | undefined): string {
  return String(s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

/**
 * Whole business days (Monday to Friday) from an ISO date to the demo's today.
 * The start day itself does not count, so something that arrived today is 0.
 */
export function businessDaysSince(since: string, today: string = TODAY): number {
  const day = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00`);
  const end = day(today);
  const cursor = day(since);
  let count = 0;
  while (cursor < end) {
    cursor.setDate(cursor.getDate() + 1);
    const weekday = cursor.getDay();
    if (weekday !== 0 && weekday !== 6) count += 1;
  }
  return count;
}

export function pluralize(count: number, singular: string, plural: string): string {
  return count === 1 ? singular : plural;
}

const BYTE_UNITS = ["B", "KB", "MB", "GB"];
const BYTE_NUMBER = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

/** A byte count for people: base 1024, pt-BR decimal comma ("1,5 KB"). */
export function formatBytes(n: number): string {
  let value = n;
  let unit = 0;
  while (value >= 1024 && unit < BYTE_UNITS.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${BYTE_NUMBER.format(value)} ${BYTE_UNITS[unit]}`;
}
