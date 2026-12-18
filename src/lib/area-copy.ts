import type { FileType, ReportConclusion, ServiceKey } from "@/types/domain";
import { areaOf, SPECIALTY_TITLES, type AreaKey, type SpecialtyKey } from "./areas";
import { SERVICE_LABELS, type Tone } from "./constants";

type ExamFileType = Exclude<FileType, "report" | "supplement">;

const FILE_TYPES: Record<AreaKey, Record<ExamFileType, string>> = {
  documentos: { questioned: "Peça questionada", standard: "Padrão de confronto", test: "Peça de teste" },
  calculos: { questioned: "Peças do processo", standard: "Cálculos de referência", test: "Planilha auxiliar" },
  medica: { questioned: "Prontuário e exames", standard: "Laudos anteriores", test: "Exame complementar" },
  digital: { questioned: "Evidência digital", standard: "Arquivo de referência", test: "Cópia de trabalho" },
  contabil: { questioned: "Demonstrações e livros", standard: "Documentos de suporte", test: "Planilha auxiliar" },
  ambiental: { questioned: "Relatórios de campo", standard: "Licenças e referências", test: "Amostra complementar" },
};

export function fileTypeLabel(type: FileType, area: AreaKey): string {
  if (type === "report") return "Laudo (PDF)";
  if (type === "supplement") return "Complemento";
  return FILE_TYPES[area][type];
}

const CONCLUSIONS: Record<AreaKey, [positive: string, negative: string]> = {
  documentos: ["Autêntica", "Não autêntica"],
  calculos: ["Cálculo confirmado", "Valor divergente apurado"],
  medica: ["Nexo causal constatado", "Nexo causal não constatado"],
  digital: ["Evidência íntegra", "Evidência adulterada"],
  contabil: ["Escrituração confirmada", "Divergência contábil apurada"],
  ambiental: ["Dano constatado", "Dano não constatado"],
};

/** Planning is advice, not a dispute: its own labels, though it lives in the "calculos" area. */
const PLANNING_CONCLUSIONS: Record<ReportConclusion, string> = {
  positive: "Benefício viável",
  negative: "Requisitos não atendidos",
  inconclusive: "Depende de documentação",
};

export function conclusionLabel(c: ReportConclusion, area: AreaKey, specialty?: SpecialtyKey): string {
  if (specialty === "previdenciario") return PLANNING_CONCLUSIONS[c];
  if (c === "inconclusive") return "Inconclusivo";
  return CONCLUSIONS[area][c === "positive" ? 0 : 1];
}

export const CONCLUSION_TONE: Record<ReportConclusion, Tone> = {
  positive: "green",
  negative: "red",
  inconclusive: "gray",
};

/** Second line of the document title, agreeing with "Laudo Pericial" / "Parecer Técnico". */
const SPECIALTY_ADJECTIVE: Record<SpecialtyKey, string> = {
  pjecalc: "de Cálculos Trabalhistas",
  civel: "de Liquidação de Sentença",
  previdenciario: "Previdenciário",
  grafotecnica: "Grafotécnico",
  documentoscopia: "Documentoscópico",
  papiloscopia: "Papiloscópico",
  medica: "Médico",
  digital: "de Documento Digital",
  contabil: "Contábil",
  ambiental: "Ambiental",
};

/** Plural form for "Quesitos Técnicos …". */
const SPECIALTY_ADJECTIVE_PLURAL: Record<SpecialtyKey, string> = {
  ...SPECIALTY_ADJECTIVE,
  previdenciario: "Previdenciários",
  grafotecnica: "Grafotécnicos",
  documentoscopia: "Documentoscópicos",
  papiloscopia: "Papiloscópicos",
  medica: "Médicos",
  contabil: "Contábeis",
  ambiental: "Ambientais",
};

export function documentTitle(service: ServiceKey, specialty: SpecialtyKey): [string, string] {
  if (specialty === "previdenciario" && service !== "questions") return ["Relatório de", "Planejamento Previdenciário"];
  if (service === "questions") return ["Quesitos Técnicos", SPECIALTY_ADJECTIVE_PLURAL[specialty]];
  if (service === "report") return ["Laudo Pericial", SPECIALTY_ADJECTIVE[specialty]];
  return ["Parecer Técnico", SPECIALTY_ADJECTIVE[specialty]];
}

export interface SectionSlot {
  key: string;
  title: string;
}

const s = (key: string, title: string): SectionSlot => ({ key, title });

const DOCUMENTS = [
  s("preambulo", "Preâmbulo"),
  s("objeto", "Objeto"),
  s("quesitos", "Quesitos"),
  s("material", "Material examinado"),
  s("metodologia", "Metodologia"),
  s("exame", "Exame"),
  s("confronto", "Confronto"),
  s("respostas", "Respostas aos quesitos"),
  s("limitacoes", "Limitações"),
  s("conclusao", "Conclusão"),
];

const DIGITAL = [
  s("preambulo", "Preâmbulo"),
  s("objeto", "Objeto"),
  s("material", "Material examinado e cadeia de custódia"),
  s("metodologia", "Metodologia"),
  s("exame", "Exame"),
  s("achados", "Achados"),
  s("respostas", "Respostas aos quesitos"),
  s("conclusao", "Conclusão"),
  s("encerramento", "Encerramento"),
];

const PLANNING = [
  s("diagnostico", "Diagnóstico"),
  s("regras", "Regras"),
  s("valor", "Valor"),
  s("financeiro", "Financeiro"),
  s("execucao", "Execução"),
  s("premissas", "Premissas"),
];

const CALCULATION = [
  s("preambulo", "Preâmbulo"),
  s("objeto", "Objeto"),
  s("documentos", "Documentos e parâmetros"),
  s("metodologia", "Metodologia"),
  s("memoria", "Memória de cálculo"),
  s("resultado", "Resultado"),
  s("respostas", "Respostas aos quesitos"),
  s("conclusao", "Conclusão"),
];

const MEDICAL = [
  s("preambulo", "Preâmbulo"),
  s("objeto", "Objeto"),
  s("quesitos", "Quesitos"),
  s("historico", "Histórico e documentos médicos"),
  s("exame", "Exame pericial"),
  s("discussao", "Discussão"),
  s("respostas", "Respostas aos quesitos"),
  s("conclusao", "Conclusão"),
];

const ENVIRONMENTAL = [
  s("preambulo", "Preâmbulo"),
  s("objeto", "Objeto"),
  s("quesitos", "Quesitos"),
  s("vistoria", "Vistoria e material"),
  s("metodologia", "Metodologia"),
  s("analise", "Análise"),
  s("respostas", "Respostas aos quesitos"),
  s("conclusao", "Conclusão"),
];

const QUESTIONS = [
  s("objeto", "Objeto"),
  s("quesitos", "Quesitos propostos"),
  s("justificativa", "Justificativa técnica"),
];

const TEMPLATES: Record<SpecialtyKey, SectionSlot[]> = {
  grafotecnica: DOCUMENTS,
  documentoscopia: DOCUMENTS,
  papiloscopia: DOCUMENTS,
  digital: DIGITAL,
  previdenciario: PLANNING,
  pjecalc: CALCULATION,
  civel: CALCULATION,
  contabil: CALCULATION,
  medica: MEDICAL,
  ambiental: ENVIRONMENTAL,
};

export function sectionTemplate(service: ServiceKey, specialty: SpecialtyKey): SectionSlot[] {
  return service === "questions" ? QUESTIONS : TEMPLATES[specialty];
}

export function coverLabels(specialty: SpecialtyKey): { conclusion: string; highlights: string } {
  return specialty === "previdenciario"
    ? { conclusion: "Recomendação", highlights: "Pontos principais" }
    : { conclusion: "Conclusão", highlights: "Fundamentos principais" };
}

export function serviceLabel(service: ServiceKey, specialty?: SpecialtyKey): string {
  return specialty ? `${SERVICE_LABELS[service]} · ${SPECIALTY_TITLES[specialty]}` : SERVICE_LABELS[service];
}

export function usesSignatures(specialty: SpecialtyKey): boolean {
  return areaOf(specialty) === "documentos";
}
