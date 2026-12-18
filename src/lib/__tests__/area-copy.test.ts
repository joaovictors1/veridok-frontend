import { describe, expect, it } from "vitest";
import { PRACTICE_AREAS } from "@/features/landing/content";
import {
  conclusionLabel,
  coverLabels,
  documentTitle,
  fileTypeLabel,
  sectionTemplate,
  serviceLabel,
  usesSignatures,
} from "../area-copy";
import { AREAS, SPECIALTY_TITLES, areaOf, type SpecialtyKey } from "../areas";

const ALL = Object.keys(SPECIALTY_TITLES) as SpecialtyKey[];

describe("areas", () => {
  it("keeps the landing titles in sync", () => {
    expect(PRACTICE_AREAS.map((a) => [a.key, a.title])).toEqual(AREAS.map((a) => [a.key, a.title]));
    for (const area of PRACTICE_AREAS) {
      expect(area.specialties.map((s) => s.key)).toEqual(AREAS.find((a) => a.key === area.key)!.specialties);
      for (const s of area.specialties) expect(s.title).toBe(SPECIALTY_TITLES[s.key]);
    }
  });

  it("maps every specialty to its area", () => {
    expect(areaOf("previdenciario")).toBe("calculos");
    expect(areaOf("papiloscopia")).toBe("documentos");
    expect(areaOf("medica")).toBe("medica");
  });
});

describe("area copy", () => {
  it("labels file types by area", () => {
    expect(fileTypeLabel("questioned", "medica")).toBe("Prontuário e exames");
    expect(fileTypeLabel("standard", "documentos")).toBe("Padrão de confronto");
    expect(fileTypeLabel("questioned", "digital")).toBe("Evidência digital");
    expect(fileTypeLabel("report", "ambiental")).toBe("Laudo (PDF)");
    expect(fileTypeLabel("supplement", "calculos")).toBe("Complemento");
  });

  it("labels conclusions by area", () => {
    expect(conclusionLabel("negative", "digital")).toBe("Evidência adulterada");
    expect(conclusionLabel("positive", "documentos")).toBe("Autêntica");
    expect(conclusionLabel("inconclusive", "medica")).toBe("Inconclusivo");
    expect(conclusionLabel("positive", "calculos", "previdenciario")).toBe("Benefício viável");
  });

  it("titles documents by service and specialty", () => {
    expect(documentTitle("report", "grafotecnica")).toEqual(["Laudo Pericial", "Grafotécnico"]);
    expect(documentTitle("challenge", "digital")).toEqual(["Parecer Técnico", "de Documento Digital"]);
    expect(documentTitle("counterExam", "digital")).toEqual(["Parecer Técnico", "de Documento Digital"]);
    expect(documentTitle("report", "previdenciario")).toEqual(["Relatório de", "Planejamento Previdenciário"]);
    expect(documentTitle("questions", "medica")).toEqual(["Quesitos Técnicos", "Médicos"]);
  });

  it("uses the section templates from the spec", () => {
    expect(sectionTemplate("report", "grafotecnica").map((s) => s.title)).toEqual([
      "Preâmbulo",
      "Objeto",
      "Quesitos",
      "Material examinado",
      "Metodologia",
      "Exame",
      "Confronto",
      "Respostas aos quesitos",
      "Limitações",
      "Conclusão",
    ]);
    expect(sectionTemplate("report", "previdenciario").map((s) => s.title)).toEqual([
      "Diagnóstico",
      "Regras",
      "Valor",
      "Financeiro",
      "Execução",
      "Premissas",
    ]);
    expect(sectionTemplate("questions", "medica").map((s) => s.title)).toEqual([
      "Objeto",
      "Quesitos propostos",
      "Justificativa técnica",
    ]);
  });

  it("gives every specialty a template with unique ASCII keys", () => {
    for (const s of ALL) {
      for (const service of ["report", "challenge", "counterExam", "questions"] as const) {
        const keys = sectionTemplate(service, s).map((x) => x.key);
        expect(keys.length).toBeGreaterThan(0);
        expect(new Set(keys).size).toBe(keys.length);
        keys.forEach((k) => expect(k).toMatch(/^[a-z0-9-]+$/));
      }
    }
  });

  it("names the cover blocks", () => {
    expect(coverLabels("grafotecnica")).toEqual({ conclusion: "Conclusão", highlights: "Fundamentos principais" });
    expect(coverLabels("previdenciario")).toEqual({ conclusion: "Recomendação", highlights: "Pontos principais" });
  });

  it("labels services with the specialty", () => {
    expect(serviceLabel("report", "medica")).toBe("Laudo pericial · Perícia médica");
    expect(serviceLabel("questions")).toBe("Elaboração de quesitos");
  });

  it("counts signatures only in documents", () => {
    expect(usesSignatures("civel")).toBe(false);
    expect(usesSignatures("grafotecnica")).toBe(true);
    expect(usesSignatures("papiloscopia")).toBe(true);
  });
});
