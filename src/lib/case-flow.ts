import { businessDaysSince } from "@/lib/format";
import type { Tone } from "@/lib/constants";
import type { CaseRecord, Payment } from "@/types/domain";

/** A case is highlighted as stalled after this many business days in the same stage. */
export const STALLED_AFTER = 3;

/** Whose move it is: the team (support/admin), the client, or the designated expert. */
export type Turn = "team" | "client" | "expert" | null;

export type Stage = "triage" | "awaitingPayment" | "insufficient" | "paid" | "examination" | "delivered";

export const STAGE_LABELS: Record<Stage, { team: string; client: string }> = {
  triage: { team: "Triagem", client: "Em análise inicial" },
  awaitingPayment: { team: "Aguardando pagamento", client: "Aguardando seu pagamento" },
  insufficient: { team: "Material insuficiente", client: "Precisamos de mais material" },
  paid: { team: "Pago, aguardando perito", client: "Pagamento confirmado" },
  examination: { team: "Em exame", client: "Em exame pelo perito" },
  delivered: { team: "Entregue", client: "Laudo disponível" },
};

export const STAGE_TONE: Record<Stage, Tone> = {
  triage: "gray",
  awaitingPayment: "amber",
  insufficient: "amber",
  paid: "blue",
  examination: "blue",
  delivered: "green",
};

/** Position on the client's six-stage line (Cadastro, Formulário, Envio, Triagem, Exame, Entrega). */
export const STAGE_STEP: Record<Stage, number> = {
  triage: 4,
  awaitingPayment: 4,
  insufficient: 4,
  paid: 5,
  examination: 5,
  delivered: 6,
};

/** The case's stage as the flow sees it: triage splits in two once a charge is open. */
export function stageOfCase(record: CaseRecord, payments: Payment[]): Stage {
  if (record.status === "triage") {
    const open = payments.some((p) => p.caseId === record.id && p.status !== "paid");
    return open ? "awaitingPayment" : "triage";
  }
  return record.status;
}

export function turnOf(stage: Stage): Turn {
  switch (stage) {
    case "triage":
    case "paid":
      return "team";
    case "awaitingPayment":
    case "insufficient":
      return "client";
    case "examination":
      return "expert";
    case "delivered":
      return null;
  }
}

/** When the case entered its current stage: the last custody event, or the submission. */
export function stageSince(record: CaseRecord): string {
  return record.custody.at(-1)?.at ?? record.sentAt;
}

export function daysInStage(record: CaseRecord, today?: string): number {
  return businessDaysSince(stageSince(record), today);
}

export function isStalled(record: CaseRecord, today?: string): boolean {
  return record.status !== "delivered" && daysInStage(record, today) >= STALLED_AFTER;
}
