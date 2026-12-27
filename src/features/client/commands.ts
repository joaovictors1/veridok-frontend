import { FilePlus2, FolderOpen, LayoutDashboard, ListChecks, UserRound } from "lucide-react";
import { SERVICE_LABELS } from "@/lib/constants";
import type { CommandItem } from "@/lib/command-search";
import type { ClientCase } from "./api/types";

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
const CLIENT_PAGES = [
  ...CLIENT_NAV,
  { href: "/client/cases/new", label: "Enviar novo caso", icon: FilePlus2 },
  { href: "/client/requests", label: "Pedidos de alteração", icon: ListChecks },
];

/** Pages plus the client's own cases. */
export function buildClientCommands(cases: ClientCase[]): CommandItem[] {
  const pages: CommandItem[] = CLIENT_PAGES.map((p) => ({
    id: `page-${p.href}`,
    label: p.label,
    group: "Páginas",
    href: p.href,
  }));
  const found: CommandItem[] = cases.map((c) => ({
    id: `case-${c.id}`,
    label: SERVICE_LABELS[c.service],
    group: "Casos",
    href: `/client/cases/${c.id}`,
    keywords: [c.code],
    hint: c.code,
  }));
  return [...pages, ...found];
}
