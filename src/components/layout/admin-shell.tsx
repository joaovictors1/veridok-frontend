"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { Avatar, Select, selectOptions, useToast } from "@/components/ui";
import { ROLE_LABELS } from "@/lib/constants";
import { buildAdminCommands } from "@/features/admin/commands";
import { ADMIN_NAV, ADMIN_NAV_ITEMS, navKeyFromPath } from "@/features/admin/nav";
import { useDemoStore } from "@/store/use-demo-store";
import type { Role } from "@/types/domain";
import admin from "./admin-shell.module.css";
import { PanelShell } from "./panel-shell";
import type { ShellNavGroup } from "./panel-shell";
import styles from "./shell.module.css";

const ROLE_OPTIONS = (Object.keys(ROLE_LABELS) as Role[]).map((r) => [r, ROLE_LABELS[r]] as const);

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const store = useDemoStore();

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

  const groups: ShellNavGroup[] = ADMIN_NAV.map((group) => ({
    title: group.title,
    items: group.items
      .filter((i) => !i.permission || store.can(i.permission))
      .map((item) => ({
        key: item.key,
        href: item.href ?? `/admin/${item.key}`,
        label: item.label,
        icon: item.icon,
        active: item.key === activeKey,
        badge:
          item.key === "change-requests"
            ? { count: pendingRequests, label: "pendentes", tone: "alert" as const }
            : undefined,
      })),
  })).filter((group) => group.items.length > 0);

  return (
    <PanelShell
      area="admin"
      notice="Protótipo interno com dados fictícios — não representa casos reais nem informações de usuários da Veridok."
      brand={{ href: "/admin/overview", suffix: "admin" }}
      navLabel="Painel administrativo"
      groups={groups}
      commands={buildAdminCommands(store)}
      wrapClassName={admin.wide}
      sideFooter={
        <>
          <span>Mockup visual · dados fictícios</span>
          <Link href="/client/dashboard">Abrir área do cliente →</Link>
        </>
      }
      topbar={
        <>
          <label className={admin.viewAs} title="Simula o painel como cada perfil o veria — apenas para demonstração">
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
        </>
      }
    >
      {forbidden ? null : children}
    </PanelShell>
  );
}
