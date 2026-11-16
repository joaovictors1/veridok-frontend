"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Avatar, Logo } from "@/components/ui";
import { DEMO_CLIENT_ID } from "@/data/seed";
import { useDemoStore } from "@/store/use-demo-store";
import styles from "./client-shell.module.css";

const TABS = [
  { href: "/client/dashboard", label: "Painel", match: ["/client/dashboard"] },
  { href: "/client/cases", label: "Meus casos", match: ["/client/cases"] },
  { href: "/client/profile", label: "Meus dados", match: ["/client/profile"] },
  { href: "/client/requests", label: "Meus pedidos", match: ["/client/requests"] },
];

export function ClientShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const store = useDemoStore();
  const user = store.user(DEMO_CLIENT_ID)!;
  const awaiting = store.db.requests.filter(
    (r) => r.userId === user.id && r.status === "awaitingConfirmation",
  ).length;

  // Authentication screens render full-bleed, without the client chrome
  if (pathname === "/client/login" || pathname === "/client/register") return <>{children}</>;

  return (
    <div className={styles.page}>
      <div className={styles.notice}>
        Protótipo da área do cliente, com dados fictícios ilustrativos — não representa casos reais.
      </div>

      <header className={styles.header}>
        <div className={styles.bar}>
          <Logo href="/client/dashboard" suffix="área do cliente" />
          <div className={styles.who}>
            <Avatar name={user.name} />
            <strong className={styles.name}>{user.name}</strong>
            <Link href="/#duvidas">Ajuda</Link>
            <Link href="/client/login">Sair</Link>
          </div>
        </div>
        <nav className={styles.tabs} aria-label="Área do cliente">
          {TABS.map((tab) => {
            const active = tab.match.some((m) => pathname.startsWith(m));
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={active ? styles.active : undefined}
                aria-current={active ? "page" : undefined}
              >
                {tab.label}
                {tab.href === "/client/requests" && awaiting > 0 && (
                  <span className={styles.badge} aria-label={`${awaiting} aguardando confirmação`}>
                    {awaiting}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </header>

      <main id="main-content" className={styles.main}>
        <div className={styles.wrap}>{children}</div>
      </main>

      <footer className={styles.footer}>
        <div className={styles.wrap}>
          Veridok — perícia grafotécnica e documentoscopia · <Link href="/">Site institucional</Link> ·{" "}
          <Link className={styles.demo} href="/admin/change-requests">
            Ver pedidos no admin (demonstração) ↗
          </Link>
        </div>
      </footer>
    </div>
  );
}
