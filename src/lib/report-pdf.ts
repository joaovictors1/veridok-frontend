/**
 * Minimal, deterministic PDF 1.4 writer for Veridok reports: text only (Helvetica, WinAnsi), following the house
 * grammar of the real reports — a summary cover with blocks 01/02/03, numbered body sections, and a footer with the
 * Veridok line and "NN / NN" on every page. Same input, same bytes: no creation date in the file.
 */

export const VERIDOK_FOOTER =
  "Veridok · CNPJ 70.121.763/0001-76 · Rua Rio Grande do Sul, 1240 – Sala 04 – Novo Paraíso – Aracaju/SE · (79) 3302-1076";

export interface PdfDocument {
  titleLines: [string, string];
  subtitle: string;
  blocks: { number: string; title: string; lines: string[] }[];
  sections: { number: string; title: string; body: string }[];
  versionNote?: string;
}

/** Windows-1252 bytes 0x80–0x9F, by Unicode code point (the rest of Latin-1 maps to itself). */
const WIN_ANSI_EXTRA: Record<number, number> = {
  0x20ac: 0x80,
  0x201a: 0x82,
  0x0192: 0x83,
  0x201e: 0x84,
  0x2026: 0x85,
  0x2020: 0x86,
  0x2021: 0x87,
  0x02c6: 0x88,
  0x2030: 0x89,
  0x0160: 0x8a,
  0x2039: 0x8b,
  0x0152: 0x8c,
  0x017d: 0x8e,
  0x2018: 0x91,
  0x2019: 0x92,
  0x201c: 0x93,
  0x201d: 0x94,
  0x2022: 0x95,
  0x2013: 0x96,
  0x2014: 0x97,
  0x02dc: 0x98,
  0x2122: 0x99,
  0x0161: 0x9a,
  0x203a: 0x9b,
  0x0153: 0x9c,
  0x017e: 0x9e,
  0x0178: 0x9f,
};

/** Encodes text in WinAnsi (Windows-1252); characters outside it become "?". */
export function encodeWinAnsi(text: string): Uint8Array {
  const out: number[] = [];
  // Accents typed as base letter + combining mark (pasted from some systems) become one character first.
  for (const ch of text.normalize("NFC")) {
    const cp = ch.codePointAt(0)!;
    if ((cp >= 0x20 && cp < 0x7f) || (cp >= 0xa0 && cp <= 0xff)) out.push(cp);
    else if (WIN_ANSI_EXTRA[cp]) out.push(WIN_ANSI_EXTRA[cp]);
    else if (cp === 0x09) out.push(0x20);
    else out.push(0x3f);
  }
  return Uint8Array.from(out);
}

const PAGE_W = 595;
const PAGE_H = 842;
const MARGIN = 56;
const TOP = PAGE_H - 72;
const BOTTOM = 64;
const BLUE = "0.082 0.325 0.91";
/** Width available for text between the margins, in points. */
export const CONTENT_WIDTH = PAGE_W - 2 * MARGIN;

// Advance widths (1/1000 em) of Helvetica and Helvetica-Bold for ASCII 32–126, from the standard AFM files.
const HELVETICA = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556,
  556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833,
  722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556,
  556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334,
  260, 334, 584,
];
const HELVETICA_BOLD = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556,
  556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833,
  722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611,
  556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389,
  280, 389, 584,
];
/** Wide characters outside ASCII; anything else unknown counts as a digit, accented letters as their base. */
const WIDE: Record<string, number> = { "—": 1000, "…": 1000, "‰": 1000, "™": 1000, Œ: 1000, œ: 944, "€": 556 };

function charWidth(ch: string, bold: boolean): number {
  const table = bold ? HELVETICA_BOLD : HELVETICA;
  const base = ch.normalize("NFD")[0];
  const code = base.charCodeAt(0);
  if (code >= 32 && code <= 126) return table[code - 32];
  return WIDE[ch] ?? 556;
}

/** Width of `text` in points at `size`. */
export function textWidth(text: string, size: number, bold = false): number {
  let units = 0;
  for (const ch of text.normalize("NFC")) units += charWidth(ch, bold);
  return (units * size) / 1000;
}

function pdfString(text: string): string {
  const bytes = encodeWinAnsi(text);
  let s = "";
  for (const b of bytes) {
    const ch = String.fromCharCode(b);
    s += ch === "(" || ch === ")" || ch === "\\" ? "\\" + ch : ch;
  }
  return `(${s})`;
}

/** Word wrap by the measured width of the text, so capitals and wide letters stay inside the margins. */
export function wrapToWidth(text: string, width: number, size: number, bold = false): string[] {
  const fits = (t: string) => textWidth(t, size, bold) <= width;
  const lines: string[] = [];
  for (const paragraph of text.replace(/\r\n/g, "\n").split("\n")) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let line = "";
    for (let word of words) {
      // A word wider than the line is cut where it stops fitting.
      while (!fits(word)) {
        if (line) lines.push(line);
        line = "";
        let cut = word.length - 1;
        while (cut > 1 && !fits(word.slice(0, cut))) cut--;
        lines.push(word.slice(0, cut));
        word = word.slice(cut);
      }
      if (!line) line = word;
      else if (fits(line + " " + word)) line += " " + word;
      else {
        lines.push(line);
        line = word;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

class Layout {
  pages: string[][] = [[]];
  y = TOP;

  private get ops() {
    return this.pages[this.pages.length - 1];
  }

  newPage() {
    this.pages.push([]);
    this.y = TOP;
  }

  private ensure(height: number) {
    if (this.y - height < BOTTOM) this.newPage();
  }

  text(text: string, size: number, opts: { bold?: boolean; blue?: boolean; x?: number; leading?: number } = {}) {
    const leading = opts.leading ?? size * 1.4;
    this.ensure(leading);
    this.y -= leading;
    const color = opts.blue ? `${BLUE} rg` : "0 0 0 rg";
    this.ops.push(
      `BT ${color} /${opts.bold ? "F2" : "F1"} ${size} Tf ${opts.x ?? MARGIN} ${this.y.toFixed(1)} Td ${pdfString(text)} Tj ET`,
    );
  }

  paragraph(text: string, size: number, opts: { bold?: boolean } = {}) {
    for (const line of wrapToWidth(text, CONTENT_WIDTH, size, opts.bold)) {
      if (line) this.text(line, size, opts);
      else this.gap(size * 0.6);
    }
  }

  gap(height: number) {
    this.y -= height;
  }

  rule() {
    this.ops.push(
      `${BLUE} RG 0.8 w ${MARGIN} ${(this.y - 5).toFixed(1)} m ${PAGE_W - MARGIN} ${(this.y - 5).toFixed(1)} l S`,
    );
    this.gap(12);
  }

  heading(number: string, title: string, size: number) {
    this.ensure(size * 1.4 + 60);
    this.text(number, size, { bold: true, blue: true });
    this.y += size * 1.4;
    this.text(title, size, { bold: true, x: MARGIN + size * 1.8 });
  }
}

export function buildReportPdf(doc: PdfDocument): Uint8Array {
  const layout = new Layout();

  // Cover: title, subtitle, optional version note, blocks 01/02/03.
  layout.text(doc.titleLines[0], 24, { bold: true, leading: 30 });
  layout.text(doc.titleLines[1], 24, { bold: true, blue: true, leading: 30 });
  layout.gap(6);
  layout.paragraph(doc.subtitle, 10);
  if (doc.versionNote) {
    layout.gap(4);
    layout.paragraph(doc.versionNote, 9, { bold: true });
  }
  for (const block of doc.blocks) {
    layout.gap(16);
    layout.heading(block.number, block.title, 11);
    layout.rule();
    for (const line of block.lines) layout.paragraph(line, 10);
  }

  // Body: numbered sections from page 2 on.
  layout.newPage();
  doc.sections.forEach((section, i) => {
    if (i > 0) layout.gap(14);
    layout.heading(section.number, section.title, 13);
    layout.rule();
    layout.paragraph(section.body, 10);
  });

  const total = layout.pages.length;
  const pad = (n: number) => String(n).padStart(2, "0");
  const streams = layout.pages.map((ops, i) =>
    [
      ...ops,
      `BT 0.4 0.4 0.4 rg /F1 7 Tf ${MARGIN} 32 Td ${pdfString(VERIDOK_FOOTER)} Tj ET`,
      `BT 0.4 0.4 0.4 rg /F1 7 Tf ${PAGE_W - MARGIN - 24} 32 Td ${pdfString(`${pad(i + 1)} / ${pad(total)}`)} Tj ET`,
    ].join("\n"),
  );

  // Objects: 1 catalog, 2 pages, 3-4 fonts, then (page, content) pairs.
  const objects: string[] = [];
  const pageIds = streams.map((_, i) => 5 + i * 2);
  objects.push("<< /Type /Catalog /Pages 2 0 R >>");
  objects.push(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${total} >>`);
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  streams.forEach((stream, i) => {
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
        `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${pageIds[i] + 1} 0 R >>`,
    );
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  });

  let out = "%PDF-1.4\n%\xe2\xe3\xcf\xd3\n";
  const offsets: number[] = [];
  objects.forEach((body, i) => {
    offsets.push(out.length);
    out += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefAt = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  out += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`;

  return Uint8Array.from(out, (ch) => ch.charCodeAt(0));
}
