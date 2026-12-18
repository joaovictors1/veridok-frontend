import type { ReportChange, ReportConclusion, ReportContent } from "@/types/domain";
import { conclusionLabel } from "./area-copy";
import { areaOf, type SpecialtyKey } from "./areas";
import { DEGREE_LABELS } from "./report-document";

export interface ReportDraft {
  conclusion: ReportConclusion;
  content: ReportContent;
}

/** Trims the ends and normalizes line breaks, so whitespace-only edits do not count as changes. */
export const normalizeText = (text: string): string => text.replace(/\r\n/g, "\n").trim();

/** Comparison key: runs of spaces, tabs and line breaks count as one space, so whitespace alone is no change. */
const sameText = (a: string, b: string): boolean => a.replace(/\s+/g, " ").trim() === b.replace(/\s+/g, " ").trim();

const figures = (content: ReportContent) => (content.keyFigures ?? []).map((k) => `${k.label}: ${k.value}`).join("; ");

/** Field-by-field changes from `before` to `after`, with the audit labels of the spec. */
export function diffReport(before: ReportDraft, after: ReportDraft, specialty: SpecialtyKey): ReportChange[] {
  const changes: ReportChange[] = [];
  const push = (field: string, label: string, a: string, b: string) => {
    if (!sameText(a, b)) changes.push({ field, label, before: normalizeText(a), after: normalizeText(b) });
  };
  const area = areaOf(specialty);
  push(
    "conclusion",
    "Conclusão",
    conclusionLabel(before.conclusion, area, specialty),
    conclusionLabel(after.conclusion, area, specialty),
  );
  push("headline", "Frase-título", before.content.headline, after.content.headline);
  push("summary", "Resumo", before.content.summary, after.content.summary);
  push(
    "degree",
    "Grau",
    before.content.degree ? DEGREE_LABELS[before.content.degree] : "—",
    after.content.degree ? DEGREE_LABELS[after.content.degree] : "—",
  );
  push("keyFigures", "Números-chave", figures(before.content), figures(after.content));
  after.content.highlights.forEach((h, i) =>
    push(`highlights.${i}`, `Fundamento ${i + 1}`, before.content.highlights[i] ?? "", h),
  );
  after.content.sections.forEach((section, i) => {
    const old = before.content.sections.find((s) => s.key === section.key)?.body ?? "";
    push(`sections.${section.key}`, `Seção ${String(i + 1).padStart(2, "0")} · ${section.title}`, old, section.body);
  });
  return changes;
}

/** The same draft with every text trimmed, as it is stored. */
export function normalizeDraft(draft: ReportDraft): ReportDraft {
  const c = draft.content;
  return {
    conclusion: draft.conclusion,
    content: {
      ...c,
      headline: normalizeText(c.headline),
      summary: normalizeText(c.summary),
      highlights: c.highlights.map(normalizeText) as [string, string, string],
      keyFigures: c.keyFigures?.map((k) => ({ label: normalizeText(k.label), value: normalizeText(k.value) })),
      sections: c.sections.map((s) => ({ ...s, body: normalizeText(s.body) })),
    },
  };
}
