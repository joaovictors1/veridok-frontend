import {
  Banknote,
  Download,
  FileCheck2,
  FolderOpen,
  LayoutDashboard,
  ListChecks,
  ScrollText,
  Settings,
  ShieldCheck,
  UserRound,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Permission } from "@/types/domain";

export type NavKey =
  | "overview"
  | "cases"
  | "users"
  | "change-requests"
  | "finance"
  | "reports"
  | "access-log"
  | "integrity"
  | "audit-export"
  | "team"
  | "settings";

export interface NavItem {
  key: NavKey;
  label: string;
  permission?: Permission;
  /** Overrides the default `/admin/<key>` target (skips a redirect hop). */
  href?: string;
  icon: LucideIcon;
}

export interface NavGroup {
  title: string | null;
  items: NavItem[];
}

export const ADMIN_NAV: NavGroup[] = [
  {
    title: "Operação",
    items: [
      { key: "overview", label: "Visão geral", icon: LayoutDashboard },
      { key: "cases", label: "Casos", permission: "view.cases", icon: FolderOpen },
      { key: "users", label: "Usuários", permission: "view.users", icon: UserRound },
      {
        key: "change-requests",
        label: "Pedidos de alteração",
        permission: "view.requests",
        href: "/admin/change-requests/pending",
        icon: ListChecks,
      },
      { key: "finance", label: "Financeiro", permission: "view.finance", icon: Banknote },
      { key: "reports", label: "Laudos emitidos", permission: "view.reports", icon: FileCheck2 },
    ],
  },
  {
    title: "Cadeia de custódia",
    items: [
      { key: "access-log", label: "Registro de acessos", permission: "view.custody", icon: ScrollText },
      { key: "integrity", label: "Integridade de arquivos", permission: "view.custody", icon: ShieldCheck },
      { key: "audit-export", label: "Exportar auditoria", permission: "audit.export", icon: Download },
    ],
  },
  {
    title: "Sistema",
    items: [
      { key: "team", label: "Peritos e equipe", permission: "view.team", icon: UsersRound },
      { key: "settings", label: "Configurações", permission: "view.team", icon: Settings },
    ],
  },
];

export const ADMIN_NAV_ITEMS = ADMIN_NAV.flatMap((g) => g.items);

export function navKeyFromPath(pathname: string): NavKey | null {
  const segment = pathname.split("/")[2];
  return ADMIN_NAV_ITEMS.find((i) => i.key === segment)?.key ?? null;
}
