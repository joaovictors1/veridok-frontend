import { FolderOpen, LayoutDashboard, ListChecks, UserRound } from "lucide-react";
import { SERVICE_LABELS } from "@/lib/constants";
import type { CommandItem } from "@/lib/command-search";
import type { DemoStore } from "@/store/demo-store";

export const CLIENT_NAV = [
  { href: "/client/dashboard", label: "Painel", icon: LayoutDashboard },
  { href: "/client/cases", label: "Meus casos", icon: FolderOpen },
  { href: "/client/profile", label: "Meus dados", icon: UserRound },
  { href: "/client/requests", label: "Meus pedidos", icon: ListChecks },
];

/** Pages plus the cases of one client. */
export function buildClientCommands(store: DemoStore, userId: string): CommandItem[] {
  const pages: CommandItem[] = CLIENT_NAV.map((p) => ({
    id: `page-${p.href}`,
    label: p.label,
    group: "Páginas",
    href: p.href,
  }));
  const cases: CommandItem[] = store.db.cases
    .filter((c) => c.userId === userId)
    .map((c) => ({
      id: `case-${c.id}`,
      label: SERVICE_LABELS[c.service],
      group: "Casos",
      href: `/client/cases/${c.id}`,
      keywords: [c.id, c.lawsuit],
      hint: c.id,
    }));
  return [...pages, ...cases];
}
