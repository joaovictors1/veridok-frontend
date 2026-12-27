"use client";

import { CircleHelp, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Avatar } from "@/components/ui";
import { buildClientCommands, CLIENT_DATA_TABS, CLIENT_NAV } from "@/features/client/commands";
import { signOut } from "@/features/auth/session";
import { useCases, useChangeRequests, useProfile } from "@/features/client/api/client-api";
import { PanelShell } from "./panel-shell";
import type { ShellNavGroup } from "./panel-shell";
import { SectionTabs } from "./section-tabs";
import styles from "./shell.module.css";

/** Pages for whoever is not signed in: they render full-bleed, without the client chrome or its data. */
const OPEN_PAGES = ["/client/login", "/client/register", "/client/reset-password", "/client/confirm-email"];

export function ClientShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return OPEN_PAGES.includes(pathname) ? children : <SignedInShell pathname={pathname}>{children}</SignedInShell>;
}

function SignedInShell({ pathname, children }: { pathname: string; children: ReactNode }) {
  const profile = useProfile().data;
  const cases = useCases().data ?? [];
  const requests = useChangeRequests().data ?? [];
  const awaiting = requests.filter((r) => r.status === "awaitingConfirmation").length;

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
      brand={{ href: "/client/dashboard" }}
      navLabel="Área do cliente"
      groups={groups}
      commands={buildClientCommands(cases)}
      subnav={subnav}
      sideFooter={
        <>
          <span>Veridok — perícia grafotécnica e documentoscopia</span>
          <Link href="/">Site institucional</Link>
        </>
      }
      topbar={
        <>
          <Link href="/#duvidas" className={styles.topLink}>
            <CircleHelp size={16} aria-hidden="true" />
            <span className={styles.topLinkLabel}>Ajuda</span>
          </Link>
          <button type="button" className={`${styles.topLink} ${styles.topButton}`} onClick={() => void signOut()}>
            <LogOut size={16} aria-hidden="true" />
            <span className={styles.topLinkLabel}>Sair</span>
          </button>
          {profile && (
            <div className={styles.who}>
              <Avatar name={profile.name} />
              <div>
                <strong>{profile.name}</strong>
                <small>Cliente</small>
              </div>
            </div>
          )}
        </>
      }
    >
      {children}
    </PanelShell>
  );
}
