import type { Permission, Role, TeamMember } from "@/types/domain";

export const ALL_PERMISSIONS: Permission[] = [
  "view.cases",
  "view.users",
  "view.requests",
  "view.finance",
  "view.reports",
  "view.custody",
  "view.team",
  "request.approveSimple",
  "request.approveIdentity",
  "finance.operate",
  "report.issue",
  "team.manage",
  "audit.export",
  "user.suspend",
  "case.operate",
];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  owner: ALL_PERMISSIONS,
  expert: ["view.cases", "view.reports", "report.issue"],
  support: ["view.cases", "view.users", "view.requests", "request.approveSimple", "case.operate"],
  finance: ["view.finance", "finance.operate"],
};

export const OWNER_ONLY_PERMISSIONS: Permission[] = ["team.manage", "request.approveIdentity", "audit.export"];

export const PERMISSION_LABELS: Record<Permission, string> = {
  "view.cases": "Ver casos",
  "view.users": "Ver usuários e fichas",
  "view.requests": "Ver pedidos de alteração",
  "view.finance": "Ver financeiro",
  "view.reports": "Ver laudos emitidos",
  "view.custody": "Ver registro de acessos e integridade",
  "view.team": "Ver equipe e configurações",
  "request.approveSimple": "Aprovar pedidos simples (telefone, e-mail, senha, qualificação, OAB)",
  "request.approveIdentity": "Aprovar troca de nome ou CPF/CNPJ",
  "finance.operate": "Confirmar pagamento e reemitir boleto",
  "report.issue": "Registrar exame e emitir laudo",
  "team.manage": "Convidar, ajustar e desativar membros da equipe",
  "audit.export": "Exportar auditoria completa",
  "user.suspend": "Suspender e reativar contas de clientes",
  "case.operate": "Triar casos, emitir cobrança e designar perito",
};

export const PERMISSION_GROUPS: ReadonlyArray<readonly [string, Permission[]]> = [
  [
    "Visualização",
    ["view.cases", "view.users", "view.requests", "view.finance", "view.reports", "view.custody", "view.team"],
  ],
  ["Ações", ["case.operate", "request.approveSimple", "finance.operate", "report.issue", "user.suspend"]],
  ["Exclusivas do Admin", OWNER_ONLY_PERMISSIONS],
];

export function permissionsOf(member: TeamMember): Permission[] {
  if (member.role === "owner") return ALL_PERMISSIONS.slice();
  const base = ROLE_PERMISSIONS[member.role].filter((p) => !member.removedPermissions.includes(p));
  return [...new Set([...base, ...member.extraPermissions])];
}
