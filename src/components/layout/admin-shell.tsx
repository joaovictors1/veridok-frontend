"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { Avatar, Select, selectOptions, useToast } from "@/components/ui";
import { ROLE_LABELS } from "@/lib/constants";
import { buildAdminCommands } from "@/features/admin/commands";
import {
  ADMIN_NAV_ITEMS,
  ADMIN_SECTIONS,
  isSectionPage,
  navKeyFromPath,
  pageHref,
  pageItem,
  sectionOf,
} from "@/features/admin/nav";
import { useDemoStore } from "@/store/use-demo-store";
import type { Role } from "@/types/domain";
import admin from "./admin-shell.module.css";
import { buildNotices } from "@/features/admin/notifications";
import { NotificationBell } from "./notification-bell";
import { PanelShell } from "./panel-shell";
import { SectionTabs } from "./section-tabs";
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

  const allowed = (key: (typeof ADMIN_NAV_ITEMS)[number]["key"]) => {
    const permission = pageItem(key).permission;
    return !permission || store.can(permission);
  };
  const activeSection = sectionOf(activeKey);

  // One list of sections; each opens its first page this profile may see.
  const groups: ShellNavGroup[] = [
    {
      title: null,
      items: ADMIN_SECTIONS.flatMap((section) => {
        const pages = section.pages.filter((p) => allowed(p.key));
        if (!pages.length) return [];
        const hasRequests = pages.some((p) => p.key === "change-requests");
        return [
          {
            key: section.key,
            href: pageHref(pages[0].key),
            label: section.label,
            icon: section.icon,
            active: section === activeSection,
            badge: hasRequests
              ? { count: pendingRequests, label: "pedidos pendentes", tone: "alert" as const }
              : undefined,
          },
        ];
      }),
    },
  ];

  const tabs = activeSection?.pages.filter((p) => allowed(p.key)) ?? [];
  const subnav =
    activeSection && tabs.length > 1 && isSectionPage(pathname) && !forbidden ? (
      <SectionTabs
        label={`Páginas de ${activeSection.label}`}
        tabs={tabs.map((p) => ({
          href: pageHref(p.key),
          label: p.tab,
          active: p.key === activeKey,
          count: p.key === "change-requests" ? pendingRequests : undefined,
        }))}
      />
    ) : null;

  return (
    <PanelShell
      area="admin"
      notice="Protótipo interno com dados fictícios — não representa casos reais nem informações de usuários da Veridok."
      brand={{ href: "/admin/overview", suffix: "admin" }}
      navLabel="Painel administrativo"
      groups={groups}
      commands={buildAdminCommands(store)}
      wrapClassName={admin.wide}
      subnav={subnav}
      sideFooter={
        <>
          <span>Mockup visual · dados fictícios</span>
          <Link href="/client/dashboard">
            Abrir área do cliente <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </>
      }
      topbar={
        <>
          <NotificationBell items={buildNotices(store)} />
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
