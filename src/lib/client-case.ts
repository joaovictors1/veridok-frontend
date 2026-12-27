import { SERVICE_LABELS } from "@/lib/constants";
import type { CaseRecord } from "@/types/domain";

export const CASE_STAGES = ["Cadastro", "Formulário", "Envio", "Triagem", "Exame", "Entrega"] as const;

/** 1-based index of the stage a case is currently in (8 = past the last stage: all complete). */
export function stageOf(record: Pick<CaseRecord, "status">): number {
  switch (record.status) {
    case "triage":
    case "insufficient":
      return 4;
    case "paid":
    case "examination":
      return 5;
    case "delivered":
      return 8;
  }
}

export function caseTitle(record: Pick<CaseRecord, "service">): string {
  return SERVICE_LABELS[record.service];
}

export function caseDetail(record: Pick<CaseRecord, "service" | "signatures">): string {
  if (record.signatures) {
    return `${record.signatures} ${record.signatures === 1 ? "escrita" : "escritas"}`;
  }
  return record.service === "counterExam" ? "Contraexame do material" : "Serviço sob avaliação";
}
