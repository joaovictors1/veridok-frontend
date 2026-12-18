import type { CaseRecord, ExpertReport, ReportDegree, ReportVersion } from "@/types/domain";
import { conclusionLabel, coverLabels, documentTitle } from "./area-copy";
import { areaOf, SPECIALTY_TITLES } from "./areas";
import { formatDate } from "./format";
import type { PdfDocument } from "./report-pdf";

export const DEGREE_LABELS: Record<ReportDegree, string> = {
  inconclusive: "Inconclusivo",
  limited: "Limitado",
  moderate: "Moderado",
  high: "Elevado",
};

const pad = (n: number) => String(n).padStart(2, "0");

export interface ReportDocumentInput {
  report: ExpertReport;
  version: ReportVersion;
  record: CaseRecord;
  expertLicense: string;
  /** The version this one replaces, when it is a revision. */
  previous?: ReportVersion;
}

/** Maps a report version onto the Veridok house grammar: cover blocks 01/02/03, then numbered sections. */
export function toPdfDocument({ report, version, record, expertLicense, previous }: ReportDocumentInput): PdfDocument {
  const { content } = version;
  const area = areaOf(record.specialty);
  const labels = coverLabels(record.specialty);

  const conclusionLines = [content.headline, content.summary];
  if (record.specialty !== "previdenciario" || record.service === "questions") {
    conclusionLines.push(`Resultado: ${conclusionLabel(version.conclusion, area, record.specialty)}`);
  }
  if (content.degree) conclusionLines.push(`Grau: ${DEGREE_LABELS[content.degree]}`);
  content.keyFigures?.forEach((k) => conclusionLines.push(`${k.label}: ${k.value}`));

  const expert = expertLicense ? `${version.issuedBy} · ${expertLicense}` : version.issuedBy;
  const identification = [
    `Processo: ${record.lawsuit || "sem processo informado"}`,
    `Solicitante: ${report.requester}`,
    `Perito: ${expert}`,
    `Material: ${report.examinedFileIds.length} arquivo(s) com hash registrado no recebimento`,
    `Caso ${record.id} · Laudo ${report.id} · versão ${version.number}`,
  ];

  return {
    titleLines: documentTitle(record.service, record.specialty),
    subtitle: `${SPECIALTY_TITLES[record.specialty]} · Aracaju/SE, ${formatDate(version.issuedAt)}`,
    versionNote: previous
      ? `Versão ${version.number} · substitui a versão ${previous.number} de ${formatDate(previous.issuedAt)} · justificativa: ${version.justification ?? ""}`
      : undefined,
    blocks: [
      { number: "01", title: labels.conclusion, lines: conclusionLines },
      { number: "02", title: "Identificação", lines: identification },
      { number: "03", title: labels.highlights, lines: content.highlights.map((h, i) => `${i + 1}  ${h}`) },
    ],
    sections: content.sections.map((s, i) => ({ number: pad(i + 1), title: s.title, body: s.body })),
  };
}
