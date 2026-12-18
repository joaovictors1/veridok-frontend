import { describe, expect, it } from "vitest";
import { NAV_LINKS, PRACTICE_AREAS, SERVICE_GROUPS, SERVICE_OPTIONS, SPECIALTIES, TEAM, areaOf } from "../content";

describe("taxonomia da landing", () => {
  it("tem seis áreas e dez especialidades, na ordem da spec", () => {
    expect(PRACTICE_AREAS.map((a) => a.key)).toEqual([
      "calculos",
      "documentos",
      "medica",
      "digital",
      "contabil",
      "ambiental",
    ]);
    expect(SPECIALTIES).toHaveLength(10);
    expect(PRACTICE_AREAS[0].specialties.map((s) => s.title)).toEqual([
      "Cálculos trabalhistas (PJe-Calc)",
      "Liquidação de sentença cível",
      "Planejamento previdenciário",
    ]);
  });

  it("cada especialidade tem chave única e sabe a sua área", () => {
    expect(new Set(SPECIALTIES.map((s) => s.key)).size).toBe(10);
    expect(areaOf("papiloscopia").key).toBe("documentos");
    expect(areaOf("civel").key).toBe("calculos");
  });

  it("o formulário oferece orientação, os serviços e todas as especialidades, sem valor repetido", () => {
    expect(SERVICE_GROUPS.map((g) => g.label)).toEqual([null, "Serviços", ...PRACTICE_AREAS.map((a) => a.title)]);
    const values = SERVICE_OPTIONS.map(([v]) => v);
    expect(new Set(values).size).toBe(values.length);
    expect(values).toContain("grafotecnica");
  });

  it("nenhum serviço nem link do menu se diz só grafotécnico", () => {
    expect(SERVICE_GROUPS[1].options.map(([, label]) => label)).not.toContain("Laudo pericial grafotécnico");
    expect(NAV_LINKS.map((l) => l.label as string)).not.toContain("Grafotécnica");
  });

  it("a equipe só cita especialidades que existem", () => {
    const keys = new Set<string>(SPECIALTIES.map((s) => s.key));
    for (const m of TEAM) for (const a of m.areas) expect(keys.has(a)).toBe(true);
  });
});
