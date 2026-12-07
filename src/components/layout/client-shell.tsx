"use client";

import { ArrowUpRight, CircleHelp, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Avatar } from "@/components/ui";
import { buildClientCommands, CLIENT_DATA_TABS, CLIENT_NAV } from "@/features/client/commands";
import { DEMO_CLIENT_ID } from "@/data/seed";
import { useDemoStore } from "@/store/use-demo-store";
import { PanelShell } from "./panel-shell";
import type { ShellNavGroup } from "./panel-shell";
import { SectionTabs } from "./section-tabs";
import styles from "./shell.module.css";

export function ClientShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const store = useDemoStore();
  const user = store.user(DEMO_CLIENT_ID)!;
  const awaiting = store.db.requests.filter((r) => r.userId === user.id && r.status === "awaitingConfirmation").length;

  // Authentication screens render full-bleed, without the client chrome
  if (pathname === "/client/login" || pathname === "/client/register") return <>{children}</>;

  const groups: ShellNavGroup[] = [
    {
      title: "Área do cliente",
      items: CLIENT_NAV.map((item) => ({
        key: item.href,
        ...item,
        active:
          pathname.startsWith(item.href) ||
          (item.href === "/client/profile" && pathname.startsWith("/client/requests")),
        badge:
          item.href === "/client/profile"
            ? { count: awaiting, label: "pedidos aguardando sua confirmação", tone: "blue" as const }
            : undefined,
      })),
    },
  ];

  const inData = CLIENT_DATA_TABS.some((t) => pathname === t.href);
  const subnav = inData ? (
    <SectionTabs
      label="Páginas de Meus dados"
      tabs={CLIENT_DATA_TABS.map((t) => ({
        ...t,
        active: pathname === t.href,
        count: t.href === "/client/requests" ? awaiting : undefined,
        countLabel: "aguardando sua confirmação",
        tone: "blue" as const,
      }))}
    />
  ) : null;

  return (
    <PanelShell
      area="client"
      notice="Protótipo da área do cliente, com dados fictícios ilustrativos — não representa casos reais."
      brand={{ href: "/client/dashboard" }}
      navLabel="Área do cliente"
      groups={groups}
      commands={buildClientCommands(store, user.id)}
      subnav={subnav}
      sideFooter={
        <>
          <span>Veridok — perícia grafotécnica e documentoscopia</span>
          <Link href="/">Site institucional</Link>
          <Link href="/admin/change-requests">
            Ver pedidos no admin (demonstração) <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </>
      }
      topbar={
        <>
          <Link href="/#duvidas" className={styles.topLink}>
            <CircleHelp size={16} aria-hidden="true" />
            <span className={styles.topLinkLabel}>Ajuda</span>
          </Link>
          <Link href="/client/login" className={styles.topLink}>
            <LogOut size={16} aria-hidden="true" />
            <span className={styles.topLinkLabel}>Sair</span>
          </Link>
          <div className={styles.who}>
            <Avatar name={user.name} />
            <div>
              <strong>{user.name}</strong>
              <small>Cliente</small>
            </div>
          </div>
        </>
      }
    >
      {children}
    </PanelShell>
  );
}
