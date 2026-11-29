/**
 * Splits a display value ("R$ 1.480", "53 arquivos", 12, "—") around its first number,
 * so a count-up can animate the number and rebuild the exact original text at the end.
 * Numbers are read in pt-BR: "." groups thousands, "," starts decimals.
 */
export interface NumericParts {
  prefix: string;
  number: number | null;
  suffix: string;
  decimals: number;
  grouping: boolean;
}

const NUMBER_RE = /\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/;

export function splitNumeric(value: string | number): NumericParts {
  const text = String(value);
  if (typeof value === "number") {
    const decimals = Number.isInteger(value) ? 0 : (text.split(".")[1]?.length ?? 0);
    return { prefix: "", number: value, suffix: "", decimals, grouping: false };
  }
  const match = NUMBER_RE.exec(text);
  if (!match) return { prefix: text, number: null, suffix: "", decimals: 0, grouping: false };

  const raw = match[0];
  const [intPart, decPart = ""] = raw.split(",");
  return {
    prefix: text.slice(0, match.index),
    number: Number(intPart.replace(/\./g, "") + (decPart ? "." + decPart : "")),
    suffix: text.slice(match.index + raw.length),
    decimals: decPart.length,
    grouping: intPart.includes("."),
  };
}

export function formatNumeric(parts: NumericParts, n: number): string {
  if (parts.number === null) return parts.prefix + parts.suffix;
  const safe = Number.isFinite(n) ? n : 0;
  const body = safe.toLocaleString("pt-BR", {
    minimumFractionDigits: parts.decimals,
    maximumFractionDigits: parts.decimals,
    useGrouping: parts.grouping,
  });
  return parts.prefix + body + parts.suffix;
}
