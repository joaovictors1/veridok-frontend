import { describe, expect, it } from "vitest";
import { sha256 } from "@/lib/sha256";
import type { ExpertReport } from "@/types/domain";
import { DemoStore } from "../demo-store";

/** A documents report with a single version (the owner, José, examines documents). */
function documentsReport(store: DemoStore): ExpertReport {
  return store.db.reports.find((r) => r.versions.length === 1 && store.areaOfCase(r.caseId) === "documentos")!;
}

function edited(store: DemoStore, report: ExpertReport) {
  const current = store.currentVersion(report);
  return {
    conclusion: current.conclusion === "negative" ? ("positive" as const) : ("negative" as const),
    content: {
      ...current.content,
      sections: current.content.sections.map((s) =>
        s.key === "confronto" ? { ...s, body: "Quadro refeito com o original: três divergências de estrutura." } : s,
      ),
    },
    justification: "Exame do original entregue após a emissão.",
  };
}

const logOf = (store: DemoStore, action: string) => store.db.accessLog.filter((e) => e.action === action);

describe("report review", () => {
  it("refuses a reviewer outside the case's area", () => {
    const store = new DemoStore();
    const medical = store.db.reports.find((r) => store.areaOfCase(r.caseId) === "medica")!;
    expect(() => store.startReview(medical.id)).toThrow("Só um perito da área Perícia médica pode revisar este laudo");
  });

  it("logs the start once, even when called twice", () => {
    const store = new DemoStore();
    const report = documentsReport(store);
    store.startReview(report.id);
    store.startReview(report.id);
    const started = logOf(store, "Revisão de laudo iniciada");
    expect(started).toHaveLength(1);
    expect(started[0].detail).toBe(`${report.id} · versão 1`);
    expect(started[0].actor).toBe(store.session.actor);
    const record = store.caseById(report.caseId)!;
    expect(record.custody.at(-1)!.text).toBe(`Revisão do laudo ${report.id} iniciada por ${store.session.actor}`);
  });

  it("requires a justification of at least 15 characters", () => {
    const store = new DemoStore();
    const report = documentsReport(store);
    store.startReview(report.id);
    expect(() => store.saveRevision(report.id, { ...edited(store, report), justification: "  curta  " })).toThrow(
      "A justificativa precisa ter ao menos 15 caracteres",
    );
  });

  it("refuses a revision that only changes whitespace", () => {
    const store = new DemoStore();
    const report = documentsReport(store);
    const current = store.currentVersion(report);
    store.startReview(report.id);
    const content = {
      ...current.content,
      headline: `  ${current.content.headline}  `,
      sections: current.content.sections.map((s) => ({
        ...s,
        body: s.body.replace(/ /, "\r\n") === s.body ? s.body : `${s.body}\r\n`,
      })),
    };
    expect(() =>
      store.saveRevision(report.id, {
        conclusion: current.conclusion,
        content,
        justification: "Só ajuste de formatação no texto.",
      }),
    ).toThrow("Nenhuma alteração em relação à versão 1");
  });

  it("refuses a revision that only doubles or trails spaces inside the text", () => {
    const store = new DemoStore();
    const report = documentsReport(store);
    const current = store.currentVersion(report);
    store.startReview(report.id);
    const content = {
      ...current.content,
      summary: current.content.summary.replace(" ", "  "),
      sections: current.content.sections.map((s, i) => (i === 0 ? { ...s, body: s.body.replace(". ", ".  \n") } : s)),
    };
    expect(() =>
      store.saveRevision(report.id, {
        conclusion: current.conclusion,
        content,
        justification: "Só ajuste de espaços no texto.",
      }),
    ).toThrow("Nenhuma alteração em relação à versão 1");
  });

  it("saves a new version without touching the previous one", () => {
    const store = new DemoStore();
    const report = documentsReport(store);
    const v1 = store.currentVersion(report);
    const v1Hash = store.fileById(v1.fileId)!.sha256;
    const v1Bytes = store.reportPdf(v1.fileId)!;
    store.startReview(report.id);

    const v2 = store.saveRevision(report.id, edited(store, report));

    expect(v2.number).toBe(2);
    expect(store.currentVersion(report)).toBe(v2);
    expect(v2.changes!.map((c) => c.field).sort()).toEqual(["conclusion", "sections.confronto"]);
    const section = v2.changes!.find((c) => c.field === "sections.confronto")!;
    expect(section.label).toBe("Seção 07 · Confronto");
    expect(section.after).toBe("Quadro refeito com o original: três divergências de estrutura.");
    expect(v2.justification).toBe("Exame do original entregue após a emissão.");

    expect(store.reportPdf(v1.fileId)).toBe(v1Bytes);
    expect(store.fileById(v1.fileId)!.sha256).toBe(v1Hash);
    const v2File = store.fileById(v2.fileId)!;
    expect(v2File.sha256).not.toBe(v1Hash);
    expect(v2File.sha256).toBe(sha256(store.reportPdf(v2.fileId)!));
    expect(v2File.name).toBe(`laudo_${report.id}_v2.pdf`);

    const revised = logOf(store, "Laudo revisado");
    expect(revised).toHaveLength(2);
    expect(revised.map((e) => e.detail).join("\n")).toContain(`${report.id} · v2 · Seção 07 · Confronto:`);
    expect(logOf(store, "Revisão encerrada sem alterações")).toHaveLength(0);
    const record = store.caseById(report.caseId)!;
    expect(record.custody.at(-1)!.text).toBe(
      `Laudo ${report.id} revisado — versão 2 por ${store.session.actor}. Justificativa: Exame do original entregue após a emissão.`,
    );
    expect(store.reviewing[report.id]).toBeUndefined();
    store.endReview(report.id);
    expect(logOf(store, "Revisão encerrada sem alterações")).toHaveLength(0);
  });

  it("shortens long texts in the audit line", () => {
    const store = new DemoStore();
    const report = documentsReport(store);
    store.startReview(report.id);
    const input = edited(store, report);
    input.content = {
      ...input.content,
      summary: "x".repeat(120),
    };
    store.saveRevision(report.id, input);
    const line = logOf(store, "Laudo revisado").find((e) => e.detail.includes("Resumo"))!;
    expect(line.detail).toContain(`→ ${"x".repeat(60)}…`);
  });

  it("logs leaving without saving once", () => {
    const store = new DemoStore();
    const report = documentsReport(store);
    store.startReview(report.id);
    store.endReview(report.id);
    store.endReview(report.id);
    const ended = logOf(store, "Revisão encerrada sem alterações");
    expect(ended).toHaveLength(1);
    expect(ended[0].detail).toBe(`${report.id} · versão 1`);
    expect(() => store.saveRevision(report.id, edited(store, report))).toThrow(/revisão/i);
  });

  it("puts every version in the audit manifest", () => {
    const store = new DemoStore();
    const report = documentsReport(store);
    store.startReview(report.id);
    store.saveRevision(report.id, edited(store, report));
    const manifest = JSON.parse(store.buildManifest(report.id));
    expect(manifest.versoes).toHaveLength(2);
    expect(manifest.versoes[1].justificativa).toBe("Exame do original entregue após a emissão.");
    expect(manifest.versoes[1].alteracoes).toHaveLength(2);
  });
});

describe("issue report with content", () => {
  it("issues version 1 with the content written by the expert", () => {
    const store = new DemoStore();
    const record = store.db.cases.find((c) => c.status === "examination" && c.expert === store.session.actor)!;
    const content = {
      headline: "Escrita convergente",
      summary: "Resumo da conclusão do exame.",
      highlights: ["Um", "Dois", "Três"] as [string, string, string],
      sections: [{ key: "preambulo", title: "Preâmbulo", body: "Texto." }],
    };
    const report = store.issueReport(record.id, { conclusion: "positive", content });
    expect(report.versions).toHaveLength(1);
    expect(store.currentVersion(report).content.headline).toBe("Escrita convergente");
    expect(store.reportPdf(store.reportFileId(report))).toBeInstanceOf(Uint8Array);
  });
});
