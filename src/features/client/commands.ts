import { serviceLabel } from "@/lib/area-copy";
import { FolderOpen, LayoutDashboard, ListChecks, UserRound } from "lucide-react";
import type { CommandItem } from "@/lib/command-search";
import type { DemoStore } from "@/store/demo-store";

/** The client's menu: three places. "Meus dados" also holds the change requests, as a tab. */
export const CLIENT_NAV = [
  { href: "/client/dashboard", label: "Painel", icon: LayoutDashboard },
  { href: "/client/cases", label: "Meus casos", icon: FolderOpen },
  { href: "/client/profile", label: "Meus dados", icon: UserRound },
];

/** The tabs of "Meus dados". */
export const CLIENT_DATA_TABS = [
  { href: "/client/profile", label: "Dados cadastrais" },
  { href: "/client/requests", label: "Pedidos de alteração" },
];

/** Every page the palette can open, the change requests included. */
const CLIENT_PAGES = [...CLIENT_NAV, { href: "/client/requests", label: "Pedidos de alteração", icon: ListChecks }];

/** Pages plus the cases of one client. */
export function buildClientCommands(store: DemoStore, userId: string): CommandItem[] {
  const pages: CommandItem[] = CLIENT_PAGES.map((p) => ({
    id: `page-${p.href}`,
    label: p.label,
    group: "Páginas",
    href: p.href,
  }));
  const cases: CommandItem[] = store.db.cases
    .filter((c) => c.userId === userId)
    .map((c) => ({
      id: `case-${c.id}`,
      label: serviceLabel(c.service, c.specialty),
      group: "Casos",
      href: `/client/cases/${c.id}`,
      keywords: [c.id, c.lawsuit],
      hint: c.id,
    }));
  return [...pages, ...cases];
}
