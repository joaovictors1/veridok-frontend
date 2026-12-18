/** The six practice areas of the "central de perícias"; each one groups one or more specialties. */
export type AreaKey = "calculos" | "documentos" | "medica" | "digital" | "contabil" | "ambiental";

/** The ten specialties; areas with a single specialty share its key. */
export type SpecialtyKey =
  | "pjecalc"
  | "civel"
  | "previdenciario"
  | "grafotecnica"
  | "documentoscopia"
  | "papiloscopia"
  | "medica"
  | "digital"
  | "contabil"
  | "ambiental";

export const AREAS: ReadonlyArray<{ key: AreaKey; title: string; specialties: SpecialtyKey[] }> = [
  { key: "calculos", title: "Cálculos judiciais", specialties: ["pjecalc", "civel", "previdenciario"] },
  {
    key: "documentos",
    title: "Documentos e identificação",
    specialties: ["grafotecnica", "documentoscopia", "papiloscopia"],
  },
  { key: "medica", title: "Perícia médica", specialties: ["medica"] },
  { key: "digital", title: "Forense digital", specialties: ["digital"] },
  { key: "contabil", title: "Perícia contábil", specialties: ["contabil"] },
  { key: "ambiental", title: "Perícia ambiental", specialties: ["ambiental"] },
];

export const AREA_TITLES = Object.fromEntries(AREAS.map((a) => [a.key, a.title])) as Record<AreaKey, string>;

export const SPECIALTY_TITLES: Record<SpecialtyKey, string> = {
  pjecalc: "Cálculos trabalhistas (PJe-Calc)",
  civel: "Liquidação de sentença cível",
  previdenciario: "Planejamento previdenciário",
  grafotecnica: "Perícia grafotécnica",
  documentoscopia: "Documentoscopia",
  papiloscopia: "Papiloscopia",
  medica: "Perícia médica",
  digital: "Forense digital",
  contabil: "Perícia contábil",
  ambiental: "Perícia ambiental",
};

export function areaOf(specialty: SpecialtyKey): AreaKey {
  return AREAS.find((a) => a.specialties.includes(specialty))!.key;
}
