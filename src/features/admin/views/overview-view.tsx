"use client";

import Link from "next/link";
import { AlertTriangle, Banknote, FileCheck2, ListChecks, Microscope, Search, Wallet } from "lucide-react";
import type { ReactNode } from "react";
import { CountUp, Stagger, StaggerItem } from "@/components/motion";
import { Button, ExamSurface, Panel, Timeline } from "@/components/ui";
import { REQUEST_TYPE_LABELS } from "@/lib/constants";
import { formatCurrency, formatCurrencyCompact, formatDate, pluralize, TODAY } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import { visibleCases, visibleReports } from "../helpers";
import styles from "./overview-view.module.css";

interface AttentionItem {
  tag: string;
  text: string;
  href: string;
  action: string;
}

export function OverviewView() {
  const store = useDemoStore();
  const cases = visibleCases(store);
  const month = TODAY.slice(0, 7);
  const finance = store.financeSummary(month);
  const pendingRequests = store.db.requests.filter((r) => r.status === "pending");

  const items: AttentionItem[] = [];
  if (store.can("view.requests")) {
    pendingRequests.forEach((r) =>
      items.push({
        tag: `Pedido de alteração · ${REQUEST_TYPE_LABELS[r.type]}`,
        text: `${store.user(r.userId)?.name} — ${formatDate(r.createdAt)}`,
        href: "/admin/change-requests/pending",
        action: "Analisar",
      }),
    );
  }
  if (store.can("view.finance")) {
    store.db.payments
      .filter((p) => p.status === "overdue")
      .forEach((p) =>
        items.push({
          tag: "Pagamento em atraso",
          text: `${p.caseId} · ${store.user(p.userId)?.name} · ${formatCurrency(p.amount)}`,
          href: "/admin/finance",
          action: "Ver cobrança",
        }),
      );
  }
  if (store.can("view.cases")) {
    cases
      .filter((c) => c.status === "insufficient")
      .forEach((c) =>
        items.push({
          tag: "Material insuficiente",
          text: `${c.id} · ${store.user(c.userId)?.name} — aguardando complemento`,
          href: `/admin/cases/${c.id}`,
          action: "Abrir caso",
        }),
      );
  }
  if (store.can("view.custody")) {
    Object.entries(store.checks)
      .filter(([, check]) => !check.ok)
      .forEach(([fileId]) => {
        const file = store.fileById(fileId)!;
        items.push({
          tag: "Divergência de integridade",
          text: `${file.name} · ${file.caseId}`,
          href: "/admin/integrity",
          action: "Ver arquivo",
        });
      });
  }

  const recent = store.db.accessLog.slice(-6).reverse();

  const firstName = store.session.actor.split(" ")[0];

  return (
    <Stagger>
      <StaggerItem>
        <ExamSurface as="section" className={styles.hero}>
          <p className={styles.eyebrow}>Visão geral · {formatDate(TODAY)}</p>
          <h1 className={styles.greeting}>
            Bom dia, <em>{firstName}.</em>
          </h1>
          <p className={`${ExamSurface.mutedClass} ${styles.lede}`}>O que mudou e o que precisa da sua decisão.</p>

          <div className={styles.kpis}>
            {store.can("view.cases") && (
              <>
                <Kpi
                  value={cases.filter((c) => c.status === "triage").length}
                  label="casos em triagem"
                  href="/admin/cases"
                  icon={<Search />}
                />
                <Kpi
                  value={cases.filter((c) => c.status === "examination").length}
                  label="em exame"
                  href="/admin/cases"
                  icon={<Microscope />}
                />
              </>
            )}
            {store.can("view.reports") && (
              <Kpi
                value={visibleReports(store).filter((r) => r.issuedAt.startsWith(month)).length}
                label="laudos emitidos no mês"
                href="/admin/reports"
                icon={<FileCheck2 />}
              />
            )}
            {store.can("view.requests") && (
              <Kpi
                value={pendingRequests.length}
                label="pedidos de alteração pendentes"
                href="/admin/change-requests/pending"
                icon={<ListChecks />}
                alert={pendingRequests.length > 0}
              />
            )}
            {store.can("view.finance") && (
              <>
                <Kpi
                  value={formatCurrencyCompact(finance.billed)}
                  label="faturado em novembro"
                  href="/admin/finance"
                  icon={<Banknote />}
                />
                <Kpi
                  value={formatCurrencyCompact(finance.receivable + finance.overdue)}
                  label="a receber (inclui atrasos)"
                  href="/admin/finance"
                  icon={finance.overdue > 0 ? <AlertTriangle /> : <Wallet />}
                  alert={finance.overdue > 0}
                />
              </>
            )}
          </div>
        </ExamSurface>
      </StaggerItem>

      <StaggerItem>
        <div className={styles.columns}>
          <Panel
            title="Precisa da sua atenção"
            subtitle={`${items.length} ${pluralize(items.length, "item", "itens")}`}
            padded={false}
          >
            {items.length === 0 ? (
              <p className={styles.none}>Nada pendente para o seu perfil.</p>
            ) : (
              <ul className={styles.attention}>
                {items.map((item, i) => (
                  <li key={`${item.tag}-${i}`}>
                    <span className={styles.dot} data-tone={toneOf(item.tag)} aria-hidden="true" />
                    <div className={styles.attentionText}>
                      <span className={styles.tag}>{item.tag}</span>
                      {item.text}
                    </div>
                    <Button size="sm" variant="outline" href={item.href}>
                      {item.action}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {store.can("view.custody") && (
            <Panel title="Atividade recente" actions={<Link href="/admin/access-log">Ver registro completo</Link>}>
              <Timeline
                items={recent.map((a) => ({
                  when: formatDate(a.at, true),
                  content: (
                    <>
                      <strong>{a.actor}</strong> — {a.action} · {a.detail}
                    </>
                  ),
                }))}
              />
            </Panel>
          )}
        </div>
      </StaggerItem>
    </Stagger>
  );
}

interface KpiProps {
  value: string | number;
  label: string;
  href: string;
  icon: ReactNode;
  alert?: boolean;
}

/** Indicator tile on the dark overview header. */
function Kpi({ value, label, href, icon, alert }: KpiProps) {
  return (
    <Link href={href} className={`${ExamSurface.panelClass} ${styles.kpi} ${alert ? styles.kpiAlert : ""}`}>
      <span className={styles.kpiIcon} aria-hidden="true">
        {icon}
      </span>
      <span className={styles.kpiValue}>
        <CountUp value={value} />
      </span>
      <span className={styles.kpiLabel}>{label}</span>
    </Link>
  );
}

function toneOf(tag: string): "amber" | "red" | "blue" {
  if (tag.startsWith("Pagamento") || tag.startsWith("Divergência")) return "red";
  if (tag.startsWith("Material")) return "amber";
  return "blue";
}
