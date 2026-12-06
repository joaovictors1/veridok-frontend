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

/**
 * The sidebar: six sections, one per job. A section with several pages shows them as tabs above the page;
 * every page keeps its own address, so old links still open the same screen.
 */
export interface NavSection {
  key: string;
  label: string;
  icon: LucideIcon;
  pages: { key: NavKey; tab: string }[];
}

export const ADMIN_SECTIONS: NavSection[] = [
  { key: "home", label: "Início", icon: LayoutDashboard, pages: [{ key: "overview", tab: "Visão geral" }] },
  {
    key: "cases",
    label: "Casos",
    icon: FolderOpen,
    pages: [
      { key: "cases", tab: "Casos" },
      { key: "reports", tab: "Laudos emitidos" },
    ],
  },
  {
    key: "clients",
    label: "Clientes",
    icon: UserRound,
    pages: [
      { key: "users", tab: "Cadastros" },
      { key: "change-requests", tab: "Pedidos de alteração" },
    ],
  },
  { key: "finance", label: "Financeiro", icon: Banknote, pages: [{ key: "finance", tab: "Financeiro" }] },
  {
    key: "custody",
    label: "Custódia",
    icon: ShieldCheck,
    pages: [
      { key: "integrity", tab: "Integridade" },
      { key: "access-log", tab: "Registro de acessos" },
      { key: "audit-export", tab: "Exportar auditoria" },
    ],
  },
  {
    key: "team",
    label: "Equipe",
    icon: UsersRound,
    pages: [
      { key: "team", tab: "Peritos e equipe" },
      { key: "settings", tab: "Configurações" },
    ],
  },
];

export function pageItem(key: NavKey): NavItem {
  return ADMIN_NAV_ITEMS.find((i) => i.key === key)!;
}

export function pageHref(key: NavKey): string {
  const item = pageItem(key);
  return item.href ?? `/admin/${item.key}`;
}

export function sectionOf(key: NavKey | null): NavSection | undefined {
  return key ? ADMIN_SECTIONS.find((s) => s.pages.some((p) => p.key === key)) : undefined;
}

/** Whether the path is a section's own page (tabs show) rather than a record's detail page. */
export function isSectionPage(pathname: string): boolean {
  const parts = pathname.split("/").filter(Boolean);
  return parts.length <= 2 || (parts[1] === "change-requests" && parts.length === 3);
}

export function navKeyFromPath(pathname: string): NavKey | null {
  const segment = pathname.split("/")[2];
  return ADMIN_NAV_ITEMS.find((i) => i.key === segment)?.key ?? null;
}
