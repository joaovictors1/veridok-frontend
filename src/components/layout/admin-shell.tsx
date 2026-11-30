"use client";

import { Menu, X } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { PageTransition, useSafeReducedMotion } from "@/components/motion";
import { SPRING } from "@/components/motion/tokens";
import { Avatar, Logo, Select, selectOptions, useToast } from "@/components/ui";
import { ROLE_LABELS } from "@/lib/constants";
import { ADMIN_NAV, ADMIN_NAV_ITEMS, navKeyFromPath } from "@/features/admin/nav";
import { useDemoStore } from "@/store/use-demo-store";
import type { Role } from "@/types/domain";
import styles from "./shell.module.css";
import admin from "./admin-shell.module.css";
import { ThemeToggle } from "./theme-toggle";
import { useMobileMenu } from "./use-mobile-menu";

const ROLE_OPTIONS = (Object.keys(ROLE_LABELS) as Role[]).map((r) => [r, ROLE_LABELS[r]] as const);

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const store = useDemoStore();
  const reduce = useSafeReducedMotion();
  const {
    open: menuOpen,
    setOpen: setMenuOpen,
    button: menuButton,
    closeButton: menuCloseButton,
    content: menuContent,
  } = useMobileMenu();

  const activeKey = navKeyFromPath(pathname);
  const activeItem = ADMIN_NAV_ITEMS.find((i) => i.key === activeKey);
  const forbidden = !!activeItem?.permission && !store.can(activeItem.permission);
  const pendingRequests = store.db.requests.filter((r) => r.status === "pending").length;

  useEffect(() => {
    if (forbidden) {
      toast("Seu perfil não tem acesso a esta área.", "warning");
      router.replace("/admin/overview");
    }
  }, [forbidden, router, toast]);

  // The login screen renders full-bleed, without the admin chrome
  if (pathname === "/admin/login") return <>{children}</>;

  return (
    <div className={styles.page}>
      <div className={styles.notice}>
        Protótipo interno com dados fictícios — não representa casos reais nem informações de usuários da Veridok.
      </div>
      <div className={styles.shell}>
        {menuOpen && <div className={styles.scrim} onClick={() => setMenuOpen(false)} aria-hidden="true" />}

        <aside id="admin-sidebar" className={`${styles.sidebar} ${menuOpen ? styles.open : ""}`}>
          <div className={styles.brand}>
            <Logo href="/admin/overview" variant="dark" suffix="admin" size="sm" />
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
          <nav aria-label="Painel administrativo" className={styles.nav}>
            {ADMIN_NAV.map((group) => {
              const items = group.items.filter((i) => !i.permission || store.can(i.permission));
              if (items.length === 0) return null;
              return (
                <div key={group.title ?? "main"} className={styles.group}>
                  {group.title && <p className={styles.groupTitle}>{group.title}</p>}
                  {items.map((item) => {
                    const active = item.key === activeKey;
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.key}
                        href={item.href ?? `/admin/${item.key}`}
                        className={`${styles.link} ${active ? styles.active : ""}`}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setMenuOpen(false)}
                      >
                        {active && (
                          <motion.span
                            className={styles.activeBg}
                            layoutId={reduce ? undefined : "admin-nav-active"}
                            transition={SPRING}
                          />
                        )}
                        <Icon size={17} strokeWidth={1.6} aria-hidden="true" />
                        {item.label}
                        {item.key === "change-requests" && pendingRequests > 0 && (
                          <span
                            className={`${styles.badge} ${styles.badgeAlert}`}
                            aria-label={`${pendingRequests} pendentes`}
                          >
                            {pendingRequests}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              );
            })}
          </nav>
          <div className={styles.sideFoot}>
            <span>Mockup visual · dados fictícios</span>
            <Link href="/client/dashboard">Abrir área do cliente →</Link>
          </div>
        </aside>

        <div ref={menuContent} className={styles.content}>
          <header className={styles.topbar}>
            <button
              ref={menuButton}
              type="button"
              className={styles.menuButton}
              aria-expanded={menuOpen}
              aria-controls="admin-sidebar"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={18} aria-hidden="true" />
              Menu
            </button>
            <div className={styles.topRight}>
              <ThemeToggle />
              <label
                className={admin.viewAs}
                title="Simula o painel como cada perfil o veria — apenas para demonstração"
              >
                <span>Ver como</span>
                <Select
                  value={store.session.role}
                  onChange={(e) => store.setRole(e.target.value as Role)}
                  aria-label="Ver painel como perfil"
                >
                  {selectOptions(ROLE_OPTIONS)}
                </Select>
              </label>
              <div className={styles.who}>
                <Avatar name={store.session.actor} />
                <div>
                  <strong>{store.session.actor}</strong>
                  <small>{ROLE_LABELS[store.session.role]}</small>
                </div>
              </div>
            </div>
          </header>
          <main id="main-content" className={styles.main}>
            <PageTransition className={`${styles.wrap} ${admin.wide}`}>{forbidden ? null : children}</PageTransition>
          </main>
        </div>
      </div>
    </div>
  );
}
