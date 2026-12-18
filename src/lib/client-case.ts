import { usesSignatures } from "@/lib/area-copy";
import { SPECIALTY_TITLES } from "@/lib/areas";
import { SERVICE_LABELS } from "@/lib/constants";
import type { CaseRecord, CustodyEvent } from "@/types/domain";

export const CASE_STAGES = ["Cadastro", "Formulário", "Envio", "Triagem", "Exame", "Entrega"] as const;

/** 1-based index of the stage a case is currently in (8 = past the last stage: all complete). */
export function stageOf(record: CaseRecord): number {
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

export function caseTitle(record: CaseRecord): string {
  return SERVICE_LABELS[record.service];
}

export function caseDetail(record: CaseRecord): string {
  if (!usesSignatures(record.specialty)) return SPECIALTY_TITLES[record.specialty];
  if (record.signatures) {
    return `${record.signatures} ${record.signatures === 1 ? "escrita" : "escritas"}`;
  }
  return record.service === "counterExam" ? "Contraexame do material" : "Serviço sob avaliação";
}

/**
 * Client-friendly version of the internal custody log:
 * drops IPs and per-file uploads, keeps one line per milestone.
 */
export function clientTimeline(events: CustodyEvent[]): CustodyEvent[] {
  const out: CustodyEvent[] = [];
  const uploads = events.filter((e) => e.text.startsWith("Upload de"));

  for (const e of events) {
    const text = e.text;
    if (text.startsWith("Cadastro do caso")) {
      out.push({ at: e.at, text: "Caso cadastrado" });
    } else if (text.startsWith("Upload de")) {
      if (e === uploads[uploads.length - 1]) {
        const count = countUploadedFiles(uploads);
        out.push({
          at: e.at,
          text: `${count} ${count === 1 ? "arquivo recebido" : "arquivos recebidos"} — hash registrado para ${count === 1 ? "o arquivo" : "cada um"}`,
        });
      }
    } else if (text.startsWith("Pagamento confirmado")) {
      const method = text.split(" — ")[1] ?? "";
      out.push({ at: e.at, text: `Pagamento confirmado (${method})` });
    } else if (text.startsWith("Caso atribuído ao perito")) {
      out.push({ at: e.at, text: text.replace("Caso atribuído ao perito", "Perito designado:") });
    } else if (text.startsWith("Início do exame")) {
      out.push({ at: e.at, text: "Exame iniciado" });
    } else if (text.startsWith("Revisão do laudo")) {
      // The expert opening a review is internal; the client sees the saved version.
    } else if (/^Laudo \S+ revisado — versão (\d+)/.test(text)) {
      const version = text.match(/versão (\d+)/)![1];
      out.push({ at: e.at, text: `Laudo revisado — versão ${version} vigente` });
    } else if (text.startsWith("Laudo ")) {
      out.push({ at: e.at, text: text.replace(" — hash do PDF registrado", "") });
    } else if (text.startsWith("Triagem: material insuficiente")) {
      out.push({ at: e.at, text: "Triagem: material insuficiente — aguardando complemento" });
    } else if (text.startsWith("Caso em triagem")) {
      out.push({ at: e.at, text: "Caso em triagem" });
    } else {
      out.push(e);
    }
  }
  return out;
}

function countUploadedFiles(uploads: CustodyEvent[]): number {
  return uploads.reduce((total, e) => {
    const m = e.text.match(/Upload de (\d+) /);
    return total + (m ? Number(m[1]) : 1);
  }, 0);
}
