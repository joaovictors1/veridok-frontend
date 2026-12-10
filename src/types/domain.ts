export type ServiceKey = "report" | "questions" | "challenge" | "counterExam";
export type FileType = "questioned" | "standard" | "test" | "report" | "supplement";
export type PaymentMethod = "pix" | "card" | "bankSlip";

export type CaseStatus = "triage" | "paid" | "examination" | "delivered" | "insufficient";
export type ChangeRequestStatus = "pending" | "awaitingConfirmation" | "completed" | "refused";
export type PaymentStatus = "paid" | "pending" | "overdue" | "refunded";
export type UserStatus = "active" | "pendingValidation" | "suspended";
export type MemberStatus = "active" | "invited" | "deactivated";

export type ChangeRequestType = "email" | "password" | "phone" | "name" | "document" | "qualification" | "barId";

export type EditableUserField = Exclude<ChangeRequestType, "password">;

export type Role = "owner" | "expert" | "support" | "finance";

export type Permission =
  | "view.cases"
  | "view.users"
  | "view.requests"
  | "view.finance"
  | "view.reports"
  | "view.custody"
  | "view.team"
  | "request.approveSimple"
  | "request.approveIdentity"
  | "finance.operate"
  | "report.issue"
  | "team.manage"
  | "audit.export"
  | "user.suspend"
  | "case.operate";

export type ReportConclusion = "authentic" | "notAuthentic" | "inconclusive";

export interface UserHistoryEntry {
  at: string;
  field: string;
  before: string;
  after: string;
  requestId: string;
  decidedBy: string;
  result: string;
  reason: string;
}

export interface LoginEntry {
  at: string;
  ip: string;
}

export interface ClientUser {
  id: string;
  name: string;
  document: string;
  documentKind: "CPF" | "CNPJ";
  qualification: string;
  barId: string;
  phone: string;
  email: string;
  registeredAt: string;
  status: UserStatus;
  validationDocuments: string[];
  history: UserHistoryEntry[];
  logins: LoginEntry[];
}

export interface CustodyEvent {
  at: string;
  text: string;
}

export interface CaseFile {
  id: string;
  caseId: string;
  name: string;
  type: FileType;
  size: string;
  receivedAt: string;
  sha256: string;
  currentHash: string;
}

export interface CaseRecord {
  id: string;
  userId: string;
  service: ServiceKey;
  signatures: number | null;
  urgent: boolean;
  amount: number;
  sentAt: string;
  ip: string;
  status: CaseStatus;
  expert: string;
  lawsuit: string;
  paymentMethod: PaymentMethod | null;
  fileIds: string[];
  custody: CustodyEvent[];
  /** Client-facing note shown when the case is stuck (insufficient material). */
  clientNote?: string;
  /** Last delivery date, when delivered. */
  deliveredAt?: string;
}

export interface ExpertReport {
  id: string;
  caseId: string;
  requester: string;
  expert: string;
  issuedAt: string;
  conclusion: ReportConclusion;
  reportFileId: string;
  examinedFileIds: string[];
}

export interface Payment {
  id: string;
  caseId: string;
  userId: string;
  service: ServiceKey;
  signatures: number | null;
  urgent: boolean;
  date: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  confirmedAt?: string;
  slipReissuedAt?: string;
}

export interface ChangeRequest {
  id: string;
  userId: string;
  type: ChangeRequestType;
  before: string;
  after: string;
  reason: string;
  attachment: string | null;
  createdAt: string;
  status: ChangeRequestStatus;
  decidedBy?: string;
  decidedAt?: string;
  refusalReason?: string;
  confirmedAt?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: Role;
  license: string;
  status: MemberStatus;
  lastAccessAt: string | null;
  extraPermissions: Permission[];
  removedPermissions: Permission[];
}

export interface AccessLogEntry {
  at: string;
  actor: string;
  role: Role;
  action: string;
  detail: string;
  ip: string;
}

export interface IntegrityCheck {
  ok: boolean;
  registeredHash: string;
  currentHash: string;
  receivedAt: string;
  checkedAt: string;
}

export interface Database {
  team: TeamMember[];
  users: ClientUser[];
  cases: CaseRecord[];
  files: CaseFile[];
  reports: ExpertReport[];
  payments: Payment[];
  requests: ChangeRequest[];
  accessLog: AccessLogEntry[];
}

export interface AdminSession {
  role: Role;
  actor: string;
  memberId: string | null;
}
