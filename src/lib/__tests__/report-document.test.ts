import { describe, expect, it } from "vitest";
import { draftContent } from "@/data/report-drafts";
import type { CaseRecord, ExpertReport, ReportVersion } from "@/types/domain";
import { sectionTemplate } from "../area-copy";
import { toPdfDocument } from "../report-document";

function fixture(specialty: CaseRecord["specialty"], service: CaseRecord["service"] = "report") {
  const record = {
    id: "VD-9001",
    userId: "u-001",
    service,
    specialty,
    signatures: null,
    urgent: false,
    amount: 900,
    sentAt: "2026-10-01T10:00:00",
    ip: "",
    status: "delivered",
    expert: "Perito Exemplo",
    lawsuit: "0000000-00.2026.8.25.0001",
    paymentMethod: "pix",
    fileIds: [],
    custody: [],
  } as CaseRecord;
  const v1: ReportVersion = {
    number: 1,
    issuedAt: "2026-10-10T10:00:00",
    issuedBy: "Perito Exemplo",
    fileId: "a-VD-9001-laudo-v1",
    conclusion: "positive",
    content: draftContent(service, specialty),
  };
  const report: ExpertReport = {
    id: "L-2026-901",
    caseId: record.id,
    requester: "Cliente Exemplo",
    expert: "Perito Exemplo",
    issuedAt: v1.issuedAt,
    examinedFileIds: [],
    versions: [v1],
  };
  return { record, report, v1 };
}

describe("toPdfDocument", () => {
  it("numbers the body sections in template order", () => {
    const { record, report, v1 } = fixture("grafotecnica");
    const doc = toPdfDocument({ report, version: v1, record, expertLicense: "CONPEJ 0" });
    expect(doc.titleLines).toEqual(["Laudo Pericial", "Grafotécnico"]);
    expect(doc.sections.map((s) => s.title)).toEqual(sectionTemplate("report", "grafotecnica").map((s) => s.title));
    expect(doc.sections.map((s) => s.number)).toEqual(["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"]);
    expect(doc.blocks.map((b) => b.number)).toEqual(["01", "02", "03"]);
    expect(doc.blocks[1].lines.join(" ")).toContain("0000000-00.2026.8.25.0001");
    expect(doc.versionNote).toBeUndefined();
  });

  it("uses the planning cover labels", () => {
    const { record, report, v1 } = fixture("previdenciario");
    const doc = toPdfDocument({ report, version: v1, record, expertLicense: "" });
    expect(doc.blocks[0].title).toBe("Recomendação");
    expect(doc.blocks[2].title).toBe("Pontos principais");
  });

  it("notes which version a revision replaces", () => {
    const { record, report, v1 } = fixture("medica");
    const v2: ReportVersion = {
      ...v1,
      number: 2,
      issuedAt: "2026-11-02T09:00:00",
      fileId: "a-VD-9001-laudo-v2",
      justification: "Correção do grau de incapacidade após exame complementar.",
    };
    const doc = toPdfDocument({ report, version: v2, record, expertLicense: "CRM/SE 1", previous: v1 });
    expect(doc.versionNote).toContain("substitui a versão 1");
    expect(doc.versionNote).toContain("Correção do grau");
  });
});

describe("draftContent", () => {
  it("fills every template section for every specialty and service", () => {
    for (const specialty of [
      "pjecalc",
      "civel",
      "previdenciario",
      "grafotecnica",
      "documentoscopia",
      "papiloscopia",
      "medica",
      "digital",
      "contabil",
      "ambiental",
    ] as const) {
      for (const service of ["report", "questions", "challenge", "counterExam"] as const) {
        const content = draftContent(service, specialty);
        expect(content.sections.map((s) => s.key)).toEqual(sectionTemplate(service, specialty).map((s) => s.key));
        content.sections.forEach((s) => expect(s.body.trim().length).toBeGreaterThan(40));
        expect(content.highlights).toHaveLength(3);
        expect(content.headline.length).toBeGreaterThan(5);
      }
    }
  });

  it("adds a degree only to documents and key figures only to calculations", () => {
    expect(draftContent("report", "grafotecnica").degree).toBeDefined();
    expect(draftContent("report", "medica").degree).toBeUndefined();
    expect(draftContent("report", "previdenciario").keyFigures?.length).toBeGreaterThan(0);
    expect(draftContent("report", "digital").keyFigures).toBeUndefined();
  });
});
