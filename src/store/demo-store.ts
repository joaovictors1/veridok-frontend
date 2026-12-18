import { createSeedDatabase, DEMO_OWNER_NAME } from "@/data/seed";
import { conclusionLabel, fileTypeLabel } from "@/lib/area-copy";
import { AREA_TITLES, AREAS, areaOf, type AreaKey } from "@/lib/areas";
import {
  CLIENT_FIELD_LABELS,
  FIELDS_REQUIRING_ATTACHMENT,
  PAYMENT_METHOD_LABELS,
  REQUEST_TYPE_LABELS,
  ROLE_LABELS,
  SERVICE_LABELS,
} from "@/lib/constants";
import { formatBytes, formatCurrency, nowIso, TODAY } from "@/lib/format";
import { diffReport, normalizeDraft, type ReportDraft } from "@/lib/report-diff";
import { toPdfDocument } from "@/lib/report-document";
import { buildReportPdf } from "@/lib/report-pdf";
import { sha256 } from "@/lib/sha256";
import { fakeHash } from "@/lib/hash";
import { OWNER_ONLY_PERMISSIONS, PERMISSION_LABELS, ROLE_PERMISSIONS, permissionsOf } from "@/lib/permissions";
import type {
  AdminSession,
  CaseFile,
  CaseRecord,
  ChangeRequest,
  ClientUser,
  Database,
  EditableUserField,
  ExpertReport,
  IntegrityCheck,
  Payment,
  Permission,
  ReportConclusion,
  ReportVersion,
  Role,
  TeamMember,
} from "@/types/domain";

type Listener = () => void;

export type HashMatch =
  | { kind: "currentReport"; reportId: string; version: number; caseId: string; issuedAt: string; expert: string }
  | {
      kind: "supersededReport";
      reportId: string;
      version: number;
      caseId: string;
      supersededAt: string;
      currentVersion: number;
    }
  | { kind: "caseFile"; fileId: string; caseId: string; name: string; receivedAt: string }
  | { kind: "foreignReport" }
  | { kind: "none" };

/** Time of the demo's routine integrity sweep (illustrative: there is no scheduler in the prototype). */
export const ROUTINE_SWEEP_AT = `${TODAY}T03:00:00`;

function checkOf(file: CaseFile, checkedAt: string): IntegrityCheck {
  return {
    ok: file.sha256 === file.currentHash,
    registeredHash: file.sha256,
    currentHash: file.currentHash,
    receivedAt: file.receivedAt,
    checkedAt,
  };
}

function sweepChecks(files: CaseFile[], checkedAt: string): Record<string, IntegrityCheck> {
  return Object.fromEntries(files.map((f) => [f.id, checkOf(f, checkedAt)]));
}

export interface InviteInput {
  areas?: AreaKey[];
  name: string;
  email: string;
  role: Role;
  license?: string;
}

export interface ChangeRequestInput {
  field: string;
  after: string;
  reason: string;
  attachment?: string | null;
}

function requireReason(reason: string | undefined): string {
  if (!reason || !reason.trim()) throw new Error("Informe o motivo");
  return reason.trim();
}

/**
 * In-memory demo backend shared by the client area and the admin panel.
 * Every mutation throws an `Error` with a user-facing message on invalid input,
 * so views can surface it. Replace the internals with API calls when the
 * real backend arrives; the public method signatures are the contract.
 */
export class DemoStore {
  db: Database = createSeedDatabase();
  session: AdminSession = { role: "owner", actor: DEMO_OWNER_NAME, memberId: "e-01" };
  /**
   * Last known integrity state of every file. Seeded from the routine sweep so every screen reads the same
   * truth from the first render; "Verificar agora" and new uploads overwrite entries.
   */
  checks: Record<string, IntegrityCheck> = sweepChecks(this.db.files, ROUTINE_SWEEP_AT);
  verifying: Record<string, boolean> = {};
  /** When a divergence was formally registered as a custody incident, by file id. */
  incidents: Record<string, string> = {};
  /** Reviews open right now, by report id: who opened them and when. */
  reviewing: Record<string, { actor: string; startedAt: string }> = {};
  /** Last reminder sent to the client, by case id (simulated: nothing is sent). */
  reminders: Record<string, string> = {};

  private version = 0;
  private listeners = new Set<Listener>();
  private requestSeq = 230;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getVersion = (): number => this.version;

  private emit(): void {
    this.version += 1;
    this.listeners.forEach((l) => l());
  }

  // ------------------------------------------------------------------ lookups
  user = (id: string): ClientUser | undefined => this.db.users.find((u) => u.id === id);
  caseById = (id: string): CaseRecord | undefined => this.db.cases.find((c) => c.id === id);
  fileById = (id: string): CaseFile | undefined => this.db.files.find((f) => f.id === id);
  reportById = (id: string): ExpertReport | undefined => this.db.reports.find((r) => r.id === id);
  reportOfCase = (caseId: string): ExpertReport | undefined => this.db.reports.find((r) => r.caseId === caseId);
  requestById = (id: string): ChangeRequest | undefined => this.db.requests.find((r) => r.id === id);
  paymentById = (id: string): Payment | undefined => this.db.payments.find((p) => p.id === id);
  memberById = (id: string): TeamMember | undefined => this.db.team.find((m) => m.id === id);
  currentVersion = (report: ExpertReport): ReportVersion => report.versions[report.versions.length - 1];
  reportConclusion = (report: ExpertReport): ReportConclusion => this.currentVersion(report).conclusion;
  reportFileId = (report: ExpertReport): string => this.currentVersion(report).fileId;
  reportPdf = (fileId: string): Uint8Array | undefined => this.db.reportPdfs[fileId];
  areaOfCase = (caseId: string): AreaKey => areaOf(this.caseById(caseId)!.specialty);
  deliveredCount = (userId: string): number =>
    this.db.cases.filter((c) => c.userId === userId && c.status === "delivered").length;

  // -------------------------------------------------------------- permissions
  currentMember(): TeamMember | undefined {
    return this.session.memberId ? this.memberById(this.session.memberId) : undefined;
  }

  can = (permission: Permission): boolean => {
    const member = this.currentMember();
    const list =
      member && member.role === this.session.role ? permissionsOf(member) : ROLE_PERMISSIONS[this.session.role];
    return list.includes(permission);
  };

  private require(permission: Permission): void {
    if (!this.can(permission)) throw new Error("Seu perfil não tem permissão para esta ação");
  }

  setRole(role: Role): void {
    const member = this.db.team.find((m) => m.role === role && m.status === "active");
    this.session = {
      role,
      memberId: member ? member.id : null,
      actor: member ? member.name : ROLE_LABELS[role],
    };
    this.emit();
  }

  log(action: string, detail: string): void {
    this.db.accessLog.push({
      at: nowIso(),
      actor: this.session.actor,
      role: this.session.role,
      action,
      detail,
      ip: "10.0.**.12",
    });
  }

  /** A client downloads a report PDF of their own case: logged under their name, with the "client" role. */
  logClientDownload(userId: string, fileId: string): void {
    const user = this.user(userId);
    const file = this.fileById(fileId);
    if (!user || !file || this.caseById(file.caseId)?.userId !== userId) return;
    this.db.accessLog.push({
      at: nowIso(),
      actor: user.name,
      role: "client",
      action: file.type === "report" ? "Download de laudo" : "Download de arquivo",
      detail: `${file.name} · ${file.caseId}`,
      ip: user.logins.at(-1)?.ip ?? "—",
    });
    this.emit();
  }

  // ------------------------------------------------------------ client actions
  requestChange(userId: string, input: ChangeRequestInput): ChangeRequest {
    const field = input.field as EditableUserField;
    const label = CLIENT_FIELD_LABELS[field];
    if (!label || input.field === "password") throw new Error("Escolha o dado a alterar");
    const after = input.after.trim();
    const reason = input.reason.trim();
    if (!after) throw new Error("Informe o novo valor");
    if (!reason) throw new Error("Explique o motivo da alteração");
    if (FIELDS_REQUIRING_ATTACHMENT.includes(field) && !input.attachment) {
      throw new Error("Para alterar nome ou CPF/CNPJ, anexe um documento comprobatório");
    }
    const user = this.user(userId)!;
    const current = this.currentValueOf(user, field);
    if (after === current) throw new Error("O novo valor é igual ao atual");
    const open = this.db.requests.some(
      (r) => r.userId === userId && r.type === field && ["pending", "awaitingConfirmation"].includes(r.status),
    );
    if (open) throw new Error("Já existe um pedido em aberto para este dado");
    const request: ChangeRequest = {
      id: "P-" + ++this.requestSeq,
      userId,
      type: field,
      before: current,
      after,
      reason,
      attachment: input.attachment || null,
      createdAt: nowIso(),
      status: "pending",
    };
    this.db.requests.unshift(request);
    this.emit();
    return request;
  }

  /** Returns the existing open request when one already exists. */
  requestPasswordChange(userId: string): { request: ChangeRequest; alreadyOpen: boolean } {
    const existing = this.db.requests.find(
      (r) => r.userId === userId && r.type === "password" && r.status === "pending",
    );
    if (existing) return { request: existing, alreadyOpen: true };
    const request: ChangeRequest = {
      id: "P-" + ++this.requestSeq,
      userId,
      type: "password",
      before: "",
      after: "",
      reason: "Troca de senha solicitada pelo cliente",
      attachment: null,
      createdAt: nowIso(),
      status: "pending",
    };
    this.db.requests.unshift(request);
    this.emit();
    return { request, alreadyOpen: false };
  }

  private currentValueOf(user: ClientUser, field: EditableUserField): string {
    switch (field) {
      case "phone":
        return user.phone;
      case "email":
        return user.email;
      case "qualification":
        return user.qualification;
      case "barId":
        return user.barId;
      case "name":
        return user.name;
      case "document":
        return user.document;
    }
  }

  /** Client confirms the link sent to the new e-mail (simulated). */
  confirmEmailChange(requestId: string): ChangeRequest {
    const request = this.requestById(requestId);
    if (!request || request.status !== "awaitingConfirmation") {
      throw new Error("Pedido não aguarda confirmação");
    }
    const user = this.user(request.userId)!;
    user.email = request.after;
    request.status = "completed";
    request.confirmedAt = nowIso();
    user.history.push({
      at: request.confirmedAt,
      field: "E-mail (login)",
      before: request.before,
      after: request.after,
      requestId: request.id,
      decidedBy: "Cliente (confirmação por link)",
      result: "Concluído — novo login ativo; aviso enviado ao e-mail anterior",
      reason: "—",
    });
    this.log("Login confirmado pelo cliente (simulado)", `${request.id} · ${user.name}`);
    this.emit();
    return request;
  }

  /** `sha256` and `sizeBytes` come from the file the client picked; without them the hash is illustrative. */
  sendSupplement(caseId: string, fileName: string, sha256?: string, sizeBytes?: number): CaseFile {
    if (!fileName) throw new Error("Selecione o arquivo complementar");
    if (sizeBytes === 0) throw new Error("O arquivo está vazio. Escolha outro arquivo.");
    const record = this.caseById(caseId);
    if (!record) throw new Error("Caso não encontrado");
    const at = nowIso();
    const file: CaseFile = {
      id: `a-${caseId}-s${record.fileIds.length + 1}`,
      caseId,
      name: fileName,
      type: "supplement",
      size: sizeBytes === undefined ? "—" : formatBytes(sizeBytes),
      receivedAt: at,
      sha256: sha256 ?? fakeHash(caseId + fileName + Date.now()),
      currentHash: "",
    };
    file.currentHash = file.sha256;
    this.db.files.push(file);
    this.checks[file.id] = checkOf(file, at);
    record.fileIds.push(file.id);
    record.custody.push({
      at,
      text: `Complemento recebido: ${fileName} — hash registrado (o arquivo original continua preservado)`,
    });
    record.status = "triage";
    record.clientNote = undefined;
    this.emit();
    return file;
  }

  /**
   * What a hash computed in the client's browser corresponds to: a report version (any client: someone else's report
   * is only acknowledged as Veridok's), then the files of this client's own cases.
   */
  matchHash(hash: string, userId: string): HashMatch {
    const wanted = hash.toLowerCase();
    for (const report of this.db.reports) {
      const index = report.versions.findIndex((v) => this.fileById(v.fileId)?.sha256 === wanted);
      if (index < 0) continue;
      const record = this.caseById(report.caseId)!;
      if (record.userId !== userId) return { kind: "foreignReport" };
      const version = report.versions[index];
      const next = report.versions[index + 1];
      return next
        ? {
            kind: "supersededReport",
            reportId: report.id,
            version: version.number,
            caseId: report.caseId,
            supersededAt: next.issuedAt,
            currentVersion: report.versions.length,
          }
        : {
            kind: "currentReport",
            reportId: report.id,
            version: version.number,
            caseId: report.caseId,
            issuedAt: version.issuedAt,
            expert: version.issuedBy,
          };
    }
    const file = this.db.files.find(
      (f) => f.sha256 === wanted && f.type !== "report" && this.caseById(f.caseId)?.userId === userId,
    );
    if (file)
      return { kind: "caseFile", fileId: file.id, caseId: file.caseId, name: file.name, receivedAt: file.receivedAt };
    return { kind: "none" };
  }

  // ------------------------------------------------------------- admin: users
  suspendUser(userId: string, reason?: string): void {
    this.require("user.suspend");
    const why = requireReason(reason);
    const user = this.user(userId)!;
    user.status = "suspended";
    user.history.push({
      at: nowIso(),
      field: "Situação da conta",
      before: "Ativo",
      after: "Suspenso",
      requestId: "—",
      decidedBy: this.session.actor,
      result: "Aplicado",
      reason: why,
    });
    this.log("Conta suspensa", `${user.name} · ${why}`);
    this.emit();
  }

  reactivateUser(userId: string, reason?: string): void {
    this.require("user.suspend");
    const why = requireReason(reason);
    const user = this.user(userId)!;
    user.status = "active";
    user.history.push({
      at: nowIso(),
      field: "Situação da conta",
      before: "Suspenso",
      after: "Ativo",
      requestId: "—",
      decidedBy: this.session.actor,
      result: "Aplicado",
      reason: why,
    });
    this.log("Conta reativada", `${user.name} · ${why}`);
    this.emit();
  }

  // ---------------------------------------------------- admin: change requests
  permissionForRequest(request: ChangeRequest): Permission {
    return request.type === "name" || request.type === "document" ? "request.approveIdentity" : "request.approveSimple";
  }

  approveRequest(requestId: string): ChangeRequest {
    const request = this.requestById(requestId);
    if (!request || request.status !== "pending") throw new Error("Pedido não está pendente");
    const permission = this.permissionForRequest(request);
    this.require(permission);
    if (permission === "request.approveIdentity" && !request.attachment) {
      throw new Error("Pedido de identidade sem documento comprobatório não pode ser aprovado");
    }
    const user = this.user(request.userId)!;
    const label = REQUEST_TYPE_LABELS[request.type];
    request.decidedBy = this.session.actor;
    request.decidedAt = nowIso();
    let result: string;
    if (request.type === "email") {
      request.status = "awaitingConfirmation";
      result = "Aprovado — aguardando confirmação no novo e-mail";
    } else if (request.type === "password") {
      request.status = "completed";
      result = "Aprovado — link de redefinição enviado ao e-mail cadastrado";
    } else {
      this.applyUserField(user, request.type, request.after);
      request.status = "completed";
      result = "Aprovado";
    }
    user.history.push({
      at: request.decidedAt,
      field: label,
      before: request.type === "password" ? "—" : request.before,
      after: request.type === "password" ? "—" : request.after,
      requestId: request.id,
      decidedBy: this.session.actor,
      result,
      reason: request.reason,
    });
    this.log("Pedido aprovado", `${request.id} · ${label} · ${user.name}`);
    this.emit();
    return request;
  }

  private applyUserField(user: ClientUser, type: ChangeRequest["type"], value: string): void {
    switch (type) {
      case "phone":
        user.phone = value;
        break;
      case "name":
        user.name = value;
        break;
      case "document":
        user.document = value;
        break;
      case "qualification":
        user.qualification = value;
        break;
      case "barId":
        user.barId = value;
        break;
      default:
        break;
    }
  }

  refuseRequest(requestId: string, reason?: string): ChangeRequest {
    const why = requireReason(reason);
    const request = this.requestById(requestId);
    if (!request || request.status !== "pending") throw new Error("Pedido não está pendente");
    this.require(this.permissionForRequest(request));
    const user = this.user(request.userId)!;
    request.status = "refused";
    request.refusalReason = why;
    request.decidedBy = this.session.actor;
    request.decidedAt = nowIso();
    user.history.push({
      at: request.decidedAt,
      field: REQUEST_TYPE_LABELS[request.type],
      before: request.type === "password" ? "—" : request.before,
      after: request.type === "password" ? "—" : request.after,
      requestId: request.id,
      decidedBy: this.session.actor,
      result: "Recusado",
      reason: why,
    });
    this.log("Pedido recusado", `${request.id} · ${REQUEST_TYPE_LABELS[request.type]} · ${user.name}`);
    this.emit();
    return request;
  }

  // --------------------------------------------------------- admin: case flow
  /** Team members who can be designated as the case's expert: active, with a professional licence. */
  /** Active members who examine and issue reports; only those of `area` when given. */
  experts(area?: AreaKey): TeamMember[] {
    return this.db.team.filter(
      (m) =>
        m.status === "active" &&
        m.license &&
        (m.role === "expert" || m.role === "owner") &&
        (!area || m.areas.includes(area)),
    );
  }

  /** Whether the current member may review reports of `area`: issues reports and examines that area. */
  canReviewArea = (area: AreaKey): boolean => {
    if (!this.can("report.issue")) return false;
    const member = this.currentMember();
    return Boolean(member && member.role === this.session.role && member.areas.includes(area));
  };

  setMemberAreas(memberId: string, areas: AreaKey[]): void {
    this.require("team.manage");
    const member = this.memberById(memberId);
    if (!member) throw new Error("Membro não encontrado");
    if (areas.length === 0) throw new Error("Um perito precisa atender ao menos uma área");
    const titles = (list: AreaKey[]) => list.map((a) => AREA_TITLES[a]).join(", ") || "—";
    const before = titles(member.areas);
    member.areas = AREAS.map((a) => a.key).filter((k) => areas.includes(k));
    this.log("Áreas do perito alteradas", `${member.name} · ${before} → ${titles(member.areas)}`);
    this.emit();
  }

  private caseOrThrow(caseId: string): CaseRecord {
    const record = this.caseById(caseId);
    if (!record) throw new Error("Caso não encontrado");
    return record;
  }

  /** Triage accepted: opens the charge, so the client's move is to pay. */
  acceptAndCharge(caseId: string): Payment {
    this.require("case.operate");
    const record = this.caseOrThrow(caseId);
    if (record.status !== "triage") throw new Error("Só casos em triagem podem ser aceitos");
    if (this.db.payments.some((p) => p.caseId === caseId && p.status !== "paid")) {
      throw new Error("Este caso já tem uma cobrança em aberto");
    }
    if (!record.amount) throw new Error("Defina o valor do caso antes de cobrar");
    const at = nowIso();
    const method = record.paymentMethod ?? "pix";
    record.paymentMethod = method;
    const payment: Payment = {
      id: `P-${caseId.slice(-4)}-${this.db.payments.length + 1}`,
      caseId,
      userId: record.userId,
      service: record.service,
      signatures: record.signatures,
      urgent: record.urgent,
      date: at.slice(0, 10),
      method,
      status: "pending",
      amount: record.amount,
    };
    this.db.payments.push(payment);
    record.custody.push({
      at,
      text: `Triagem deferida por ${this.session.actor} — cobrança de ${formatCurrency(record.amount)} emitida (${PAYMENT_METHOD_LABELS[method]})`,
    });
    this.log("Triagem deferida e cobrança emitida", `${caseId} · ${formatCurrency(record.amount)}`);
    this.emit();
    return payment;
  }

  /** Triage found the material insufficient: the client's move is to send a supplement. */
  requestSupplement(caseId: string, note: string): void {
    this.require("case.operate");
    const record = this.caseOrThrow(caseId);
    if (record.status !== "triage") throw new Error("Só casos em triagem podem pedir complemento");
    const what = requireReason(note);
    record.status = "insufficient";
    record.clientNote = what;
    record.custody.push({
      at: nowIso(),
      text: `Triagem: material insuficiente — cliente notificado; nenhum valor cobrado`,
    });
    this.log("Complemento pedido ao cliente", `${caseId} · ${what}`);
    this.emit();
  }

  /** Simulated reminder to the client; recorded in the access log, not in the custody chain. */
  remindClient(caseId: string): void {
    this.require("case.operate");
    this.caseOrThrow(caseId);
    this.reminders[caseId] = nowIso();
    this.log("Lembrete enviado ao cliente (simulado)", caseId);
    this.emit();
  }

  /** Paid case handed to an expert: it moves to examination. */
  assignExpert(caseId: string, memberId: string): void {
    this.require("case.operate");
    const record = this.caseOrThrow(caseId);
    if (record.status !== "paid") throw new Error("Só casos pagos podem receber perito");
    const expert = this.experts().find((m) => m.id === memberId);
    if (!expert) throw new Error("Escolha um perito ativo");
    const area = areaOf(record.specialty);
    if (!expert.areas.includes(area)) throw new Error(`Este perito não atende a área ${AREA_TITLES[area]}`);
    const at = nowIso();
    record.expert = expert.name;
    record.status = "examination";
    record.custody.push({ at, text: `Caso atribuído ao perito ${expert.name} por ${this.session.actor}` });
    this.log("Perito designado", `${caseId} · ${expert.name}`);
    this.emit();
  }

  /** Generates the PDF of a new report version, registers its real hash and keeps its bytes. */
  private addReportVersion(
    report: ExpertReport,
    record: CaseRecord,
    draft: ReportDraft,
    extra: { issuedAt: string; justification?: string; changes?: ReportVersion["changes"] },
  ): ReportVersion {
    const number = report.versions.length + 1;
    const previous = report.versions.at(-1);
    const version: ReportVersion = {
      number,
      issuedAt: extra.issuedAt,
      issuedBy: this.session.actor,
      fileId: `a-${record.id}-laudo-v${number}`,
      conclusion: draft.conclusion,
      content: draft.content,
      ...(extra.justification ? { justification: extra.justification, changes: extra.changes } : {}),
    };
    report.versions.push(version);
    const license = this.db.team.find((m) => m.name === version.issuedBy)?.license ?? "";
    const bytes = buildReportPdf(toPdfDocument({ report, version, record, expertLicense: license, previous }));
    const hash = sha256(bytes);
    const file: CaseFile = {
      id: version.fileId,
      caseId: record.id,
      name: `laudo_${report.id}_v${number}.pdf`,
      type: "report",
      size: formatBytes(bytes.length),
      receivedAt: version.issuedAt,
      sha256: hash,
      currentHash: hash,
    };
    this.db.files.push(file);
    this.db.reportPdfs[file.id] = bytes;
    this.checks[file.id] = checkOf(file, version.issuedAt);
    record.fileIds.push(file.id);
    return version;
  }

  /** The designated expert records the exam and issues the report: the case is delivered. */
  issueReport(caseId: string, input: ReportDraft): ExpertReport {
    this.require("report.issue");
    const record = this.caseOrThrow(caseId);
    if (record.status !== "examination") throw new Error("Só casos em exame podem receber laudo");
    if (record.expert !== this.session.actor)
      throw new Error(`Só o perito designado (${record.expert}) emite este laudo`);
    const at = nowIso();
    const id = `L-2026-${caseId.slice(-3)}`;
    const report: ExpertReport = {
      id,
      caseId,
      requester: this.user(record.userId)?.name ?? "",
      expert: record.expert,
      issuedAt: at,
      examinedFileIds: record.fileIds.slice(),
      versions: [],
    };
    this.db.reports.push(report);
    this.addReportVersion(report, record, normalizeDraft(input), { issuedAt: at });
    record.status = "delivered";
    record.deliveredAt = at;
    record.custody.push({ at, text: `Laudo ${id} emitido e assinado digitalmente — hash do PDF registrado` });
    this.log("Laudo emitido", `${id} · ${caseId}`);
    this.emit();
    return report;
  }

  // ------------------------------------------------------- admin: report review
  private reviewTarget(reportId: string) {
    const report = this.reportById(reportId);
    if (!report) throw new Error("Laudo não encontrado");
    const record = this.caseOrThrow(report.caseId);
    const area = areaOf(record.specialty);
    if (!this.canReviewArea(area)) throw new Error(`Só um perito da área ${AREA_TITLES[area]} pode revisar este laudo`);
    return { report, record };
  }

  /** Opens a review: who and when go to the access log and the custody log, even if nothing is saved. */
  startReview(reportId: string): void {
    const { report, record } = this.reviewTarget(reportId);
    if (this.reviewing[reportId]) return;
    const at = nowIso();
    const version = this.currentVersion(report).number;
    this.reviewing[reportId] = { actor: this.session.actor, startedAt: at };
    record.custody.push({ at, text: `Revisão do laudo ${report.id} iniciada por ${this.session.actor}` });
    this.log("Revisão de laudo iniciada", `${report.id} · versão ${version}`);
    this.emit();
  }

  /** Saves the review as a new version, with its own PDF and hash; the previous version stays as it was. */
  saveRevision(reportId: string, input: ReportDraft & { justification: string }): ReportVersion {
    const { report, record } = this.reviewTarget(reportId);
    if (!this.reviewing[reportId]) throw new Error("Abra a revisão antes de salvar uma nova versão");
    const justification = input.justification.trim();
    if (justification.length < 15) throw new Error("A justificativa precisa ter ao menos 15 caracteres");
    const current = this.currentVersion(report);
    const draft = normalizeDraft(input);
    const changes = diffReport(current, draft, record.specialty);
    if (changes.length === 0) throw new Error(`Nenhuma alteração em relação à versão ${current.number}`);
    const at = nowIso();
    const version = this.addReportVersion(report, record, draft, { issuedAt: at, justification, changes });
    delete this.reviewing[reportId];
    record.custody.push({
      at,
      text: `Laudo ${report.id} revisado — versão ${version.number} por ${this.session.actor}. Justificativa: ${justification}`,
    });
    const short = (text: string) => (text.length > 60 ? `${text.slice(0, 60)}…` : text) || "—";
    changes.forEach((c) =>
      this.log(
        "Laudo revisado",
        `${report.id} · v${version.number} · ${c.label}: ${short(c.before)} → ${short(c.after)}`,
      ),
    );
    this.emit();
    return version;
  }

  /** Closes an open review without saving; does nothing when no review is open. */
  endReview(reportId: string): void {
    if (!this.reviewing[reportId]) return;
    const report = this.reportById(reportId)!;
    delete this.reviewing[reportId];
    this.log("Revisão encerrada sem alterações", `${report.id} · versão ${this.currentVersion(report).number}`);
    this.emit();
  }

  // ----------------------------------------------------------- admin: finance
  confirmPayment(paymentId: string): void {
    this.require("finance.operate");
    const payment = this.paymentById(paymentId)!;
    payment.status = "paid";
    payment.confirmedAt = nowIso();
    const record = this.caseById(payment.caseId);
    if (record && record.status === "triage") {
      record.status = "paid";
      record.custody.push({
        at: payment.confirmedAt,
        text: `Pagamento confirmado — ${PAYMENT_METHOD_LABELS[payment.method]} — deferimento da triagem`,
      });
    }
    this.log(
      "Pagamento confirmado",
      `${payment.id} · ${payment.caseId} · ${PAYMENT_METHOD_LABELS[payment.method]} · ${formatCurrency(payment.amount)}`,
    );
    this.emit();
  }

  reissueSlip(paymentId: string): void {
    this.require("finance.operate");
    const payment = this.paymentById(paymentId)!;
    payment.slipReissuedAt = nowIso();
    this.log("Boleto reemitido", `${payment.id} · ${payment.caseId} · vencimento em 3 dias úteis`);
    this.emit();
  }

  financeSummary(month: string) {
    const list = this.db.payments;
    const paidInMonth = list.filter((p) => p.date.startsWith(month) && p.status === "paid");
    const billed = paidInMonth.reduce((s, p) => s + p.amount, 0);
    const sum = (status: Payment["status"]) =>
      list.filter((p) => p.status === status).reduce((s, p) => s + p.amount, 0);
    return {
      billed,
      receivable: sum("pending"),
      overdue: sum("overdue"),
      averageTicket: paidInMonth.length ? billed / paidInMonth.length : 0,
    };
  }

  // ------------------------------------------------------- admin: integrity
  /** Recomputes hashes after a short delay, mimicking an async job. */
  verifyFiles(fileIds: string[]): Promise<IntegrityCheck[]> {
    fileIds.forEach((id) => (this.verifying[id] = true));
    this.emit();
    return new Promise((resolve) => {
      setTimeout(() => {
        const results = fileIds.map((id) => {
          delete this.verifying[id];
          const file = this.fileById(id)!;
          const check = checkOf(file, nowIso());
          this.checks[id] = check;
          this.log(
            "Verificação de integridade",
            `${file.name} · ${file.caseId} · ${check.ok ? "íntegro" : "DIVERGENTE"}`,
          );
          return check;
        });
        this.emit();
        resolve(results);
      }, 900);
    });
  }

  /** Files whose last known check diverges from the hash registered on receipt, most recent first. */
  divergentFiles(): CaseFile[] {
    return this.db.files
      .filter((f) => this.checks[f.id] && !this.checks[f.id].ok)
      .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
  }

  /** The most recent check time across all files (the sweep, or a later manual verification). */
  lastCheckAt(): string | null {
    const times = Object.values(this.checks).map((c) => c.checkedAt);
    return times.length ? times.sort().at(-1)! : null;
  }

  /** Records a divergence in the case's custody log and the access log. Idempotent per file. */
  registerIncident(fileId: string): void {
    this.require("view.custody");
    const file = this.fileById(fileId);
    if (!file) throw new Error("Arquivo não encontrado");
    const check = this.checks[fileId];
    if (!check || check.ok) throw new Error("Este arquivo não tem divergência registrada");
    if (this.incidents[fileId]) return;
    const at = nowIso();
    this.incidents[fileId] = at;
    this.caseById(file.caseId)?.custody.push({
      at,
      text: `Incidente de integridade: ${file.name} — o hash atual não corresponde ao registrado no recebimento. Registrado por ${this.session.actor}.`,
    });
    this.log("Incidente de integridade registrado", `${file.name} · ${file.caseId}`);
    this.emit();
  }

  logDownload(fileId: string): void {
    const file = this.fileById(fileId)!;
    this.log(file.type === "report" ? "Download de laudo" : "Download de original", `${file.name} · ${file.caseId}`);
    this.emit();
  }

  buildManifest(reportId: string): string {
    const report = this.reportById(reportId)!;
    const record = this.caseById(report.caseId)!;
    const owner = this.user(record.userId)!;
    const area = areaOf(record.specialty);
    const current = this.currentVersion(report);
    const pdf = this.fileById(current.fileId)!;
    return JSON.stringify(
      {
        aviso: "Manifesto de exemplo gerado por protótipo — dados fictícios",
        laudo: {
          id: report.id,
          caso: record.id,
          especialidade: record.specialty,
          solicitante: report.requester,
          solicitanteAtual: owner.name,
          perito: report.expert,
          emitidoEm: report.issuedAt,
          versaoVigente: current.number,
          conclusao: conclusionLabel(current.conclusion, area, record.specialty),
          pdf: { nome: pdf.name, sha256: pdf.sha256 },
        },
        versoes: report.versions.map((v) => ({
          numero: v.number,
          emitidoEm: v.issuedAt,
          emitidoPor: v.issuedBy,
          conclusao: conclusionLabel(v.conclusion, area, record.specialty),
          pdf: { nome: this.fileById(v.fileId)!.name, sha256: this.fileById(v.fileId)!.sha256 },
          justificativa: v.justification ?? null,
          alteracoes: v.changes ?? [],
        })),
        arquivos: report.examinedFileIds.map((id) => {
          const f = this.fileById(id)!;
          return {
            nome: f.name,
            tipo: fileTypeLabel(f.type, area),
            tamanho: f.size,
            recebidoEm: f.receivedAt,
            sha256: f.sha256,
          };
        }),
        custodia: record.custody,
        geradoEm: nowIso(),
        geradoPor: this.session.actor,
      },
      null,
      2,
    );
  }

  registerAuditPackage(reportId: string): void {
    const report = this.reportById(reportId)!;
    this.log("Pacote de auditoria gerado", `${report.id} · ${report.caseId}`);
    this.emit();
  }

  buildAuditExport(period: string): string {
    this.require("audit.export");
    const within = (at: string) => !period || at.startsWith(period);
    const content = JSON.stringify(
      {
        aviso: "Exportação de exemplo — dados fictícios",
        periodo: period || "todo",
        geradoEm: nowIso(),
        geradoPor: this.session.actor,
        arquivos: this.db.files
          .filter((f) => within(f.receivedAt))
          .map((f) => ({ caso: f.caseId, nome: f.name, recebidoEm: f.receivedAt, sha256: f.sha256 })),
        acessos: this.db.accessLog.filter((a) => within(a.at)),
      },
      null,
      2,
    );
    this.log("Auditoria exportada", period ? "Período " + period : "Todo o período");
    this.emit();
    return content;
  }

  buildPaymentsCsv(): string {
    const rows = [
      ["data", "caso", "cliente", "servico", "valor", "forma", "status"],
      ...this.db.payments.map((p) => [
        p.date,
        p.caseId,
        this.user(p.userId)?.name ?? "",
        SERVICE_LABELS[p.service],
        p.amount.toFixed(2).replace(".", ","),
        PAYMENT_METHOD_LABELS[p.method],
        p.status,
      ]),
    ];
    this.log("Exportação de lançamentos (CSV)", `${this.db.payments.length} lançamentos`);
    this.emit();
    return rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
  }

  // ---------------------------------------------------------- admin: team
  inviteMember(input: InviteInput): TeamMember {
    this.require("team.manage");
    if (!input.name.trim()) throw new Error("Informe o nome");
    if (!/^\S+@\S+\.\S+$/.test(input.email || "")) throw new Error("Informe um e-mail válido");
    if (input.role === "owner") throw new Error("Escolha um perfil");
    if (input.role === "expert" && !input.areas?.length) throw new Error("Escolha ao menos uma área");
    const member: TeamMember = {
      id: "e-" + String(this.db.team.length + 1).padStart(2, "0") + "-" + Date.now().toString(36).slice(-3),
      name: input.name.trim(),
      email: input.email.trim(),
      role: input.role,
      license: (input.license ?? "").trim(),
      status: "invited",
      lastAccessAt: null,
      extraPermissions: [],
      removedPermissions: [],
      areas: input.role === "expert" ? input.areas! : [],
    };
    this.db.team.push(member);
    this.log("Convite enviado", `${member.name} · ${ROLE_LABELS[member.role]} · ${member.email}`);
    this.emit();
    return member;
  }

  togglePermission(memberId: string, permission: Permission): void {
    if (OWNER_ONLY_PERMISSIONS.includes(permission)) {
      throw new Error("Permissão exclusiva do Admin — não pode ser delegada");
    }
    this.require("team.manage");
    const member = this.memberById(memberId)!;
    if (member.role === "owner") throw new Error("O Admin tem todas as permissões");
    const base = ROLE_PERMISSIONS[member.role];
    const has = permissionsOf(member).includes(permission);
    if (has) {
      if (base.includes(permission)) member.removedPermissions.push(permission);
      else member.extraPermissions = member.extraPermissions.filter((p) => p !== permission);
    } else if (base.includes(permission)) {
      member.removedPermissions = member.removedPermissions.filter((p) => p !== permission);
    } else {
      member.extraPermissions.push(permission);
    }
    this.log(has ? "Permissão removida" : "Permissão concedida", `${member.name} · ${PERMISSION_LABELS[permission]}`);
    this.emit();
  }

  changeMemberRole(memberId: string, role: Role): void {
    this.require("team.manage");
    const member = this.memberById(memberId)!;
    const before = member.role;
    member.role = role;
    member.extraPermissions = [];
    member.removedPermissions = [];
    this.log("Perfil alterado", `${member.name} · ${ROLE_LABELS[before]} → ${ROLE_LABELS[role]}`);
    this.emit();
  }

  deactivateMember(memberId: string, reason?: string): void {
    const why = requireReason(reason);
    this.require("team.manage");
    const member = this.memberById(memberId)!;
    member.status = "deactivated";
    this.log("Membro desativado", `${member.name} · ${why}`);
    this.emit();
  }
}

export const demoStore = new DemoStore();
