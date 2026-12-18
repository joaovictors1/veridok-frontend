/**
 * Integrity helpers for the landing's digital-forensics bench. Everything runs in the visitor's browser
 * (Web Crypto): nothing is uploaded.
 */

/** Files above this size are refused on the landing; large evidence goes through the client area. */
export const MAX_FILE_BYTES = 100 * 1024 * 1024;

/** Web Crypto's digest exists only in secure contexts (https, localhost). */
export function canHash(): boolean {
  return typeof crypto !== "undefined" && !!crypto.subtle;
}

/** SHA-256 of a text (UTF-8) or of raw bytes, as 64 lowercase hex characters. */
export async function sha256Hex(data: string | ArrayBuffer): Promise<string> {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** For each character of `b`, whether it differs from the character at the same place in `a`. */
export function diffMask(a: string, b: string): boolean[] {
  return Array.from(b, (ch, i) => ch !== a[i]);
}

const UNITS = ["B", "KB", "MB", "GB"];
const NUMBER = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

/** A byte count for people: base 1024, pt-BR decimal comma ("1,5 KB"). */
export function formatBytes(n: number): string {
  let value = n;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${NUMBER.format(value)} ${UNITS[unit]}`;
}
