import type { ReactNode } from "react";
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
  icon: ReactNode;
}

export interface NavGroup {
  title: string | null;
  items: NavItem[];
}

export const ADMIN_NAV: NavGroup[] = [
  {
    title: null,
    items: [
      { key: "overview", label: "Visão geral", icon: <path d="M2 9l7-6 7 6v7H2z" /> },
      {
        key: "cases",
        label: "Casos",
        permission: "view.cases",
        icon: (
          <>
            <rect x="3" y="2" width="12" height="14" rx="1" />
            <path d="M6 6h6M6 9h6M6 12h4" />
          </>
        ),
      },
      {
        key: "users",
        label: "Usuários",
        permission: "view.users",
        icon: (
          <>
            <circle cx="9" cy="6" r="3" />
            <path d="M3 16c0-3.3 2.7-5 6-5s6 1.7 6 5" />
          </>
        ),
      },
      {
        key: "change-requests",
        label: "Pedidos de alteração",
        permission: "view.requests",
        href: "/admin/change-requests/pending",
        icon: (
          <>
            <path d="M3 4h12M3 9h8M3 14h5" />
            <path d="M13 11l2 2 3-4" />
          </>
        ),
      },
      {
        key: "finance",
        label: "Financeiro",
        permission: "view.finance",
        icon: (
          <>
            <rect x="2" y="4" width="14" height="10" rx="1" />
            <circle cx="9" cy="9" r="2.2" />
          </>
        ),
      },
      {
        key: "reports",
        label: "Laudos emitidos",
        permission: "view.reports",
        icon: (
          <>
            <path d="M4 2h7l3 3v11H4z" />
            <path d="M7 10l1.5 1.5L11 8" />
          </>
        ),
      },
    ],
  },
  {
    title: "Cadeia de custódia",
    items: [
      {
        key: "access-log",
        label: "Registro de acessos",
        permission: "view.custody",
        icon: (
          <>
            <circle cx="9" cy="9" r="7" />
            <path d="M9 5v4l3 2" />
          </>
        ),
      },
      {
        key: "integrity",
        label: "Integridade de arquivos",
        permission: "view.custody",
        icon: (
          <>
            <path d="M9 2l6 2v5c0 4-3 6-6 7-3-1-6-3-6-7V4z" />
            <path d="M6.5 9l2 2 3-3.5" />
          </>
        ),
      },
      {
        key: "audit-export",
        label: "Exportar auditoria",
        permission: "audit.export",
        icon: <path d="M9 2v9M5.5 7.5L9 11l3.5-3.5M3 14h12" />,
      },
    ],
  },
  {
    title: "Sistema",
    items: [
      {
        key: "team",
        label: "Peritos e equipe",
        permission: "view.team",
        icon: (
          <>
            <circle cx="6" cy="6" r="2.5" />
            <circle cx="12.5" cy="7" r="2" />
            <path d="M1.5 15c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4M11 11c2.5 0 5 1 5 3.5" />
          </>
        ),
      },
      {
        key: "settings",
        label: "Configurações",
        permission: "view.team",
        icon: (
          <>
            <circle cx="9" cy="9" r="2.5" />
            <path d="M9 1.5v2.5M9 14v2.5M1.5 9H4M14 9h2.5M3.7 3.7l1.8 1.8M12.5 12.5l1.8 1.8M3.7 14.3l1.8-1.8M12.5 5.5l1.8-1.8" />
          </>
        ),
      },
    ],
  },
];

export const ADMIN_NAV_ITEMS = ADMIN_NAV.flatMap((g) => g.items);

export function navKeyFromPath(pathname: string): NavKey | null {
  const segment = pathname.split("/")[2];
  return ADMIN_NAV_ITEMS.find((i) => i.key === segment)?.key ?? null;
}
