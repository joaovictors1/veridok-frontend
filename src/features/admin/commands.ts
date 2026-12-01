import { SERVICE_LABELS } from "@/lib/constants";
import type { CommandItem } from "@/lib/command-search";
import type { DemoStore } from "@/store/demo-store";
import { ADMIN_NAV_ITEMS } from "./nav";

/** Pages the current role may open, plus cases, users and reports it may view. */
export function buildAdminCommands(store: DemoStore): CommandItem[] {
  const pages: CommandItem[] = ADMIN_NAV_ITEMS.filter((i) => !i.permission || store.can(i.permission)).map((i) => ({
    id: `page-${i.key}`,
    label: i.label,
    group: "Páginas",
    href: i.href ?? `/admin/${i.key}`,
  }));

  const cases: CommandItem[] = store.can("view.cases")
    ? store.db.cases.map((c) => ({
        id: `case-${c.id}`,
        label: SERVICE_LABELS[c.service],
        group: "Casos",
        href: `/admin/cases/${c.id}`,
        keywords: [c.id, store.user(c.userId)?.name ?? "", c.lawsuit],
        hint: c.id,
      }))
    : [];

  const users: CommandItem[] = store.can("view.users")
    ? store.db.users.map((u) => ({
        id: `user-${u.id}`,
        label: u.name,
        group: "Usuários",
        href: `/admin/users/${u.id}`,
        keywords: [u.id, u.email, u.document],
        hint: u.email,
      }))
    : [];

  const reports: CommandItem[] = store.can("view.reports")
    ? store.db.reports.map((r) => ({
        id: `report-${r.id}`,
        label: `Laudo ${r.caseId}`,
        group: "Laudos",
        href: `/admin/reports/${r.id}`,
        keywords: [r.id, r.caseId, r.requester],
        hint: r.id,
      }))
    : [];

  return [...pages, ...cases, ...users, ...reports];
}
