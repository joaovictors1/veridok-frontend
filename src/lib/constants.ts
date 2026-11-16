import type {
  CaseStatus,
  ChangeRequestStatus,
  ChangeRequestType,
  FileType,
  MemberStatus,
  PaymentMethod,
  PaymentStatus,
  ReportConclusion,
  Role,
  ServiceKey,
  UserStatus,
} from "@/types/domain";

export type Tone = "amber" | "blue" | "purple" | "green" | "red" | "gray";
type Labeled = readonly [label: string, tone: Tone];

export const SERVICE_LABELS: Record<ServiceKey, string> = {
  report: "Laudo pericial grafotécnico",
  questions: "Elaboração de quesitos",
  challenge: "Impugnação técnica de laudo",
  counterExam: "Impugnação com contraexame",
};

export const FILE_TYPE_LABELS: Record<FileType, string> = {
  questioned: "Peça questionada",
  standard: "Padrão de confronto",
  test: "Peça de teste",
  report: "Laudo assinado (PDF)",
  supplement: "Complemento",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  pix: "Pix",
  card: "Cartão de crédito",
  bankSlip: "Boleto bancário",
};

export const CASE_STATUS: Record<CaseStatus, Labeled> = {
  triage: ["Triagem", "amber"],
  paid: ["Pago, aguardando exame", "blue"],
  examination: ["Em exame", "purple"],
  delivered: ["Entregue", "green"],
  insufficient: ["Material insuficiente", "red"],
};

/** Client-side wording differs slightly from the internal one. */
export const CLIENT_CASE_STATUS: Record<CaseStatus, Labeled> = {
  ...CASE_STATUS,
  paid: ["Em exame", "purple"],
};

export const REQUEST_STATUS: Record<ChangeRequestStatus, Labeled> = {
  pending: ["Pendente", "amber"],
  awaitingConfirmation: ["Aguardando confirmação do cliente", "blue"],
  completed: ["Concluído", "green"],
  refused: ["Recusado", "red"],
};

export const CLIENT_REQUEST_STATUS: Record<ChangeRequestStatus, Labeled> = {
  pending: ["Em análise", "amber"],
  awaitingConfirmation: ["Aguardando sua confirmação", "blue"],
  completed: ["Concluído", "green"],
  refused: ["Recusado", "red"],
};

export const PAYMENT_STATUS: Record<PaymentStatus, Labeled> = {
  paid: ["Pago", "green"],
  pending: ["Pendente", "amber"],
  overdue: ["Em atraso", "red"],
  refunded: ["Estornado", "gray"],
};

export const USER_STATUS: Record<UserStatus, Labeled> = {
  active: ["Ativo", "green"],
  pendingValidation: ["Aguardando validação", "amber"],
  suspended: ["Suspenso", "red"],
};

export const MEMBER_STATUS: Record<MemberStatus, Labeled> = {
  active: ["Ativo", "green"],
  invited: ["Convite pendente", "amber"],
  deactivated: ["Desativado", "gray"],
};

export const CONCLUSION_LABELS: Record<ReportConclusion, string> = {
  authentic: "Autêntica",
  notAuthentic: "Não autêntica",
  inconclusive: "Inconclusivo",
};

export const CONCLUSION_TONE: Record<ReportConclusion, Tone> = {
  authentic: "green",
  notAuthentic: "red",
  inconclusive: "gray",
};

export const ROLE_LABELS: Record<Role, string> = {
  owner: "Dono",
  expert: "Perito",
  support: "Atendimento",
  finance: "Financeiro",
};

export const REQUEST_TYPE_LABELS: Record<ChangeRequestType, string> = {
  email: "E-mail (login)",
  password: "Senha",
  phone: "Telefone",
  name: "Nome / razão social",
  document: "CPF / CNPJ",
  qualification: "Qualificação",
  barId: "Inscrição na OAB",
};

/** Labels shown in the client's "request a change" form. */
export const CLIENT_FIELD_LABELS: Record<ChangeRequestType, string> = {
  phone: "Telefone com WhatsApp",
  email: "E-mail (login)",
  qualification: "Qualificação",
  barId: "Inscrição na OAB",
  name: "Nome completo",
  document: "CPF / CNPJ",
  password: "Senha",
};

/** Fields that require a supporting document when changed. */
export const FIELDS_REQUIRING_ATTACHMENT: ChangeRequestType[] = ["name", "document"];

export const PRICE_TABLE: Record<number, number> = {
  1: 450,
  2: 650,
  3: 850,
  4: 1030,
  5: 1200,
  6: 1350,
  7: 1500,
  8: 1650,
  9: 1800,
  10: 1950,
};

export function priceForSignatures(count: number | null, urgent: boolean): number | null {
  if (count == null) return null;
  const base = PRICE_TABLE[count];
  if (base == null) return null;
  return urgent ? base * 1.5 : base;
}

export const MONTHS: ReadonlyArray<readonly [key: string, label: string]> = [
  ["2026-06", "jun"],
  ["2026-07", "jul"],
  ["2026-08", "ago"],
  ["2026-09", "set"],
  ["2026-10", "out"],
  ["2026-11", "nov"],
];
