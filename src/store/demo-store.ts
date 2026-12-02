import { createSeedDatabase, DEMO_OWNER_NAME } from "@/data/seed";
import {
  CLIENT_FIELD_LABELS,
  FIELDS_REQUIRING_ATTACHMENT,
  FILE_TYPE_LABELS,
  PAYMENT_METHOD_LABELS,
  REQUEST_TYPE_LABELS,
  ROLE_LABELS,
  SERVICE_LABELS,
} from "@/lib/constants";
import { formatCurrency, nowIso } from "@/lib/format";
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
  Role,
  TeamMember,
} from "@/types/domain";

type Listener = () => void;

export interface InviteInput {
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
  checks: Record<string, IntegrityCheck> = {};
  verifying: Record<string, boolean> = {};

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

  sendSupplement(caseId: string, fileName: string): CaseFile {
    if (!fileName) throw new Error("Selecione o arquivo complementar");
    const record = this.caseById(caseId);
    if (!record) throw new Error("Caso não encontrado");
    const at = nowIso();
    const file: CaseFile = {
      id: `a-${caseId}-s${record.fileIds.length + 1}`,
      caseId,
      name: fileName,
      type: "supplement",
      size: "—",
      receivedAt: at,
      sha256: fakeHash(caseId + fileName + Date.now()),
      currentHash: "",
    };
    file.currentHash = file.sha256;
    this.db.files.push(file);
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

  // ----------------------------------------------------------- admin: finance
  confirmPayment(paymentId: string): void {
    this.require("finance.operate");
    const payment = this.paymentById(paymentId)!;
    payment.status = "paid";
    payment.confirmedAt = nowIso();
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
          const check: IntegrityCheck = {
            ok: file.sha256 === file.currentHash,
            registeredHash: file.sha256,
            currentHash: file.currentHash,
            receivedAt: file.receivedAt,
            checkedAt: nowIso(),
          };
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

  logDownload(fileId: string): void {
    const file = this.fileById(fileId)!;
    this.log("Download de original", `${file.name} · ${file.caseId}`);
    this.emit();
  }

  buildManifest(reportId: string): string {
    const report = this.reportById(reportId)!;
    const record = this.caseById(report.caseId)!;
    const owner = this.user(record.userId)!;
    const pdf = this.fileById(report.reportFileId)!;
    return JSON.stringify(
      {
        aviso: "Manifesto de exemplo gerado por protótipo — dados fictícios",
        laudo: {
          id: report.id,
          caso: record.id,
          solicitante: report.requester,
          solicitanteAtual: owner.name,
          perito: report.expert,
          emitidoEm: report.issuedAt,
          conclusao: report.conclusion,
          pdf: { nome: pdf.name, sha256: pdf.sha256 },
        },
        arquivos: report.examinedFileIds.map((id) => {
          const f = this.fileById(id)!;
          return {
            nome: f.name,
            tipo: FILE_TYPE_LABELS[f.type],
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
    };
    this.db.team.push(member);
    this.log("Convite enviado", `${member.name} · ${ROLE_LABELS[member.role]} · ${member.email}`);
    this.emit();
    return member;
  }

  togglePermission(memberId: string, permission: Permission): void {
    if (OWNER_ONLY_PERMISSIONS.includes(permission)) {
      throw new Error("Permissão exclusiva do Dono — não pode ser delegada");
    }
    this.require("team.manage");
    const member = this.memberById(memberId)!;
    if (member.role === "owner") throw new Error("O Dono tem todas as permissões");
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
