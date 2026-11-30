"use client";

import { FolderOpen, LayoutDashboard, ListChecks, LogOut, Menu, UserRound, X, CircleHelp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { PageTransition, useSafeReducedMotion } from "@/components/motion";
import { SPRING } from "@/components/motion/tokens";
import { Avatar, Logo } from "@/components/ui";
import { DEMO_CLIENT_ID } from "@/data/seed";
import { useDemoStore } from "@/store/use-demo-store";
import styles from "./shell.module.css";
import { ThemeToggle } from "./theme-toggle";
import { useMobileMenu } from "./use-mobile-menu";

const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/client/dashboard", label: "Painel", icon: LayoutDashboard },
  { href: "/client/cases", label: "Meus casos", icon: FolderOpen },
  { href: "/client/profile", label: "Meus dados", icon: UserRound },
  { href: "/client/requests", label: "Meus pedidos", icon: ListChecks },
];

export function ClientShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const store = useDemoStore();
  const reduce = useSafeReducedMotion();
  const {
    open: menuOpen,
    setOpen: setMenuOpen,
    button: menuButton,
    closeButton: menuCloseButton,
    content: menuContent,
  } = useMobileMenu();
  const user = store.user(DEMO_CLIENT_ID)!;
  const awaiting = store.db.requests.filter((r) => r.userId === user.id && r.status === "awaitingConfirmation").length;

  // Authentication screens render full-bleed, without the client chrome
  if (pathname === "/client/login" || pathname === "/client/register") return <>{children}</>;

  return (
    <div className={styles.page}>
      <div className={styles.notice}>
        Protótipo da área do cliente, com dados fictícios ilustrativos — não representa casos reais.
      </div>

      <div className={styles.shell}>
        {menuOpen && <div className={styles.scrim} onClick={() => setMenuOpen(false)} aria-hidden="true" />}

        <aside id="client-sidebar" className={`${styles.sidebar} ${menuOpen ? styles.open : ""}`}>
          <div className={styles.brand}>
            <Logo href="/client/dashboard" variant="dark" size="sm" />
            <button
              ref={menuCloseButton}
              type="button"
              className={styles.close}
              onClick={() => setMenuOpen(false)}
              aria-label="Fechar menu"
            >
              <X size={18} />
            </button>
          </div>

          <nav aria-label="Área do cliente" className={styles.nav}>
            <div className={styles.group}>
              <p className={styles.groupTitle}>Área do cliente</p>
              {NAV.map((item) => {
                const active = pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`${styles.link} ${active ? styles.active : ""}`}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    {active && (
                      <motion.span
                        className={styles.activeBg}
                        layoutId={reduce ? undefined : "client-nav-active"}
                        transition={SPRING}
                      />
                    )}
                    <Icon size={17} strokeWidth={1.6} aria-hidden="true" />
                    {item.label}
                    {item.href === "/client/requests" && awaiting > 0 && (
                      <span className={styles.badge} aria-label={`${awaiting} aguardando confirmação`}>
                        {awaiting}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </nav>

          <div className={styles.sideFoot}>
            <span>Veridok — perícia grafotécnica e documentoscopia</span>
            <Link href="/">Site institucional</Link>
            <Link href="/admin/change-requests">Ver pedidos no admin (demonstração) ↗</Link>
          </div>
        </aside>

        <div ref={menuContent} className={styles.content}>
          <header className={styles.topbar}>
            <button
              ref={menuButton}
              type="button"
              className={styles.menuButton}
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="client-sidebar"
            >
              <Menu size={18} aria-hidden="true" />
              Menu
            </button>
            <div className={styles.topRight}>
              <ThemeToggle />
              <Link href="/#duvidas" className={styles.topLink}>
                <CircleHelp size={16} aria-hidden="true" />
                Ajuda
              </Link>
              <Link href="/client/login" className={styles.topLink}>
                <LogOut size={16} aria-hidden="true" />
                Sair
              </Link>
              <div className={styles.who}>
                <Avatar name={user.name} />
                <div>
                  <strong>{user.name}</strong>
                  <small>Cliente</small>
                </div>
              </div>
            </div>
          </header>

          <main id="main-content" className={styles.main}>
            <PageTransition className={styles.wrap}>{children}</PageTransition>
          </main>
        </div>
      </div>
    </div>
  );
}
