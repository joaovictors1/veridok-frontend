import type { Stage } from "@/lib/case-flow";
import type {
  CaseStatus,
  ChangeRequestStatus,
  ChangeRequestType,
  FileType,
  PaymentMethod,
  PaymentStatus,
  ServiceKey,
  UserStatus,
} from "@/types/domain";

export interface ClientProfile {
  id: string;
  name: string;
  document: string;
  documentKind: string;
  qualification: string;
  barId: string;
  email: string;
  phone: string;
  status: UserStatus;
  registeredAt: string;
}

export interface ClientCase {
  id: string;
  /** What people call the case, like VD-1046. */
  code: string;
  service: ServiceKey;
  signatures: number | null;
  urgent: boolean;
  amount: number | null;
  status: CaseStatus;
  stage: Stage;
  clientNote: string;
  submittedAt: string;
  stageSince: string;
}

export interface ReceivedFile {
  id: string;
  name: string;
  type: FileType;
  contentType: string;
  sizeBytes: number;
  sha256: string;
  receivedAt: string;
}

export interface ClientCaseDetail extends ClientCase {
  lawsuit: string;
  expertName: string;
  deliveredAt: string | null;
  files: ReceivedFile[];
  payments: { id: string; code: string; amount: number; status: PaymentStatus; dueOn: string }[];
  report: { code: string; issuedAt: string; expertName: string; fileId: string } | null;
  timeline: { at: string; text: string }[];
}

export interface ClientChangeRequest {
  id: string;
  code: string;
  type: ChangeRequestType;
  before: string;
  after: string;
  reason: string;
  status: ChangeRequestStatus;
  hasAttachment: boolean;
  createdAt: string;
  decidedAt: string | null;
  refusalReason: string;
  confirmedAt: string | null;
}

export interface Upload {
  id: string;
  sha256: string;
  partBytes: number;
  partCount: number;
  receivedParts: number[];
  completed: boolean;
}

export interface NewCase {
  service: ServiceKey;
  signatures: number | null;
  urgent: boolean;
  lawsuit: string | null;
  preferredPaymentMethod: PaymentMethod | null;
  files: { type: FileType; uploadId: string }[];
}
