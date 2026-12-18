import { describe, expect, it } from "vitest";
import {
  buildReportPdf,
  CONTENT_WIDTH,
  encodeWinAnsi,
  textWidth,
  VERIDOK_FOOTER,
  wrapToWidth,
  type PdfDocument,
} from "../report-pdf";
import { sha256 } from "../sha256";

const latin1 = (bytes: Uint8Array) => Array.from(bytes, (b) => String.fromCharCode(b)).join("");

function doc(over: Partial<PdfDocument> = {}): PdfDocument {
  return {
    titleLines: ["Laudo Pericial", "Grafotécnico"],
    subtitle: "Exame comparativo de assinatura · Aracaju/SE, 3 de dezembro de 2026",
    blocks: [
      { number: "01", title: "Conclusão", lines: ["Compatibilidade gráfica positiva", "Resumo curto."] },
      { number: "02", title: "Identificação", lines: ["Processo 0000000-00.2026.8.25.0001"] },
      { number: "03", title: "Fundamentos principais", lines: ["1 Primeiro", "2 Segundo", "3 Terceiro"] },
    ],
    sections: [
      { number: "01", title: "Preâmbulo", body: "Texto do preâmbulo." },
      { number: "02", title: "Conclusão", body: "Texto da conclusão." },
    ],
    ...over,
  };
}

describe("buildReportPdf", () => {
  it("writes a PDF 1.4 envelope", () => {
    const text = latin1(buildReportPdf(doc()));
    expect(text.startsWith("%PDF-1.4")).toBe(true);
    expect(text.endsWith("%%EOF\n")).toBe(true);
  });

  it("is deterministic and content-sensitive", () => {
    const a = buildReportPdf(doc());
    const b = buildReportPdf(doc());
    expect(sha256(a)).toBe(sha256(b));
    const c = buildReportPdf(doc({ sections: [{ number: "01", title: "Preâmbulo", body: "Texto do preambulo." }] }));
    expect(sha256(c)).not.toBe(sha256(a));
  });

  it("encodes Portuguese text in WinAnsi", () => {
    const bytes = buildReportPdf(doc());
    expect(bytes.includes(0xe3)).toBe(true); // "ã"
    expect(latin1(bytes)).toContain("/WinAnsiEncoding");
  });

  it("replaces characters outside WinAnsi with ?", () => {
    const bytes = buildReportPdf(doc({ subtitle: "📄 ≥ →" }));
    expect(latin1(bytes)).toContain("(? ? ?)");
  });

  it("points every xref entry at its object", () => {
    const text = latin1(buildReportPdf(doc()));
    const xref = text.slice(text.lastIndexOf("\nxref\n"));
    const offsets = [...xref.matchAll(/^(\d{10}) 00000 n/gm)].map((m) => Number(m[1]));
    expect(offsets.length).toBeGreaterThan(4);
    offsets.forEach((offset, i) => expect(text.slice(offset, offset + 12)).toMatch(new RegExp(`^${i + 1} 0 obj`)));
  });

  it("breaks long bodies into pages, each with the footer and page count", () => {
    const body = Array.from({ length: 400 }, (_, i) => `Linha ${i + 1} do corpo do laudo.`).join("\n");
    const text = latin1(buildReportPdf(doc({ sections: [{ number: "01", title: "Exame", body }] })));
    const count = Number(/\/Count (\d+)/.exec(text)![1]);
    expect(count).toBeGreaterThan(1);
    const footer = latin1(encodeWinAnsi(VERIDOK_FOOTER)).replace(/[()\\]/g, "\\$&");
    expect(text.split(`(${footer})`).length - 1).toBe(count);
    expect(text).toContain(`(01 / ${String(count).padStart(2, "0")})`);
  });

  it("prints the version note on the cover", () => {
    const text = latin1(buildReportPdf(doc({ versionNote: "Versão 2 · substitui a versão 1" })));
    expect(text).toContain("substitui a vers");
  });
});

describe("WinAnsi and line width", () => {
  it("encodes every Windows-1252 character and composes decomposed accents", () => {
    expect([...encodeWinAnsi("™Œœ„‚†‡‰‹›ŠšŽžŸƒˆ˜")]).toEqual([
      0x99, 0x8c, 0x9c, 0x84, 0x82, 0x86, 0x87, 0x89, 0x8b, 0x9b, 0x8a, 0x9a, 0x8e, 0x9e, 0x9f, 0x83, 0x88, 0x98,
    ]);
    expect([...encodeWinAnsi("José conclusão")]).toEqual([...encodeWinAnsi("José conclusão")]);
  });

  it("wraps by the width of the text, so an all-caps paragraph stays inside the margins", () => {
    const caps = "MEMÓRIA DE CÁLCULO COM TODOS OS VALORES ATUALIZADOS ATÉ A DATA DO LAUDO ".repeat(6);
    for (const [size, bold] of [
      [10, false],
      [9, true],
    ] as const) {
      const lines = wrapToWidth(caps, CONTENT_WIDTH, size, bold);
      expect(lines.length).toBeGreaterThan(3);
      for (const line of lines) expect(textWidth(line, size, bold)).toBeLessThanOrEqual(CONTENT_WIDTH);
    }
  });

  it("still fits a long lowercase line as before", () => {
    const words = "a perícia examinou o material entregue com o método descrito neste documento ".repeat(3);
    const lines = wrapToWidth(words, CONTENT_WIDTH, 10, false);
    for (const line of lines) expect(textWidth(line, 10, false)).toBeLessThanOrEqual(CONTENT_WIDTH);
    expect(lines.length).toBeLessThanOrEqual(3);
  });
});
