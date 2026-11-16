"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Avatar, Logo, Select, selectOptions, useToast } from "@/components/ui";
import { ROLE_LABELS } from "@/lib/constants";
import { ADMIN_NAV, ADMIN_NAV_ITEMS, navKeyFromPath } from "@/features/admin/nav";
import { useDemoStore } from "@/store/use-demo-store";
import type { Role } from "@/types/domain";
import styles from "./admin-shell.module.css";

const ROLE_OPTIONS = (Object.keys(ROLE_LABELS) as Role[]).map((r) => [r, ROLE_LABELS[r]] as const);

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const store = useDemoStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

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

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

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
                    return (
                      <Link
                        key={item.key}
                        href={item.href ?? `/admin/${item.key}`}
                        className={active ? styles.active : undefined}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setMenuOpen(false)}
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 18 18"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          {item.icon}
                        </svg>
                        {item.label}
                        {item.key === "change-requests" && pendingRequests > 0 && (
                          <span className={styles.badge}>{pendingRequests}</span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              );
            })}
          </nav>
          <div className={styles.sideFooter}>
            Mockup visual · dados fictícios
            <br />
            <Link href="/client/dashboard">Abrir área do cliente →</Link>
          </div>
        </aside>

        <div className={styles.area}>
          <header className={styles.topbar}>
            <button
              ref={menuButton}
              type="button"
              className={styles.menuButton}
              aria-expanded={menuOpen}
              aria-controls="admin-sidebar"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span className="sr-only">Menu</span>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="M3 6h14M3 14h14" />
              </svg>
            </button>
            <div className={styles.topRight}>
              <label className={styles.viewAs} title="Simula o painel como cada perfil o veria — apenas para demonstração">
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
                  <span>{ROLE_LABELS[store.session.role]}</span>
                </div>
              </div>
            </div>
          </header>
          <main id="main-content" className={styles.main}>
            {forbidden ? null : children}
          </main>
        </div>
      </div>
    </div>
  );
}
