"use client";

import Link from "next/link";
import { Button, PageHeader, Panel, StatCard, StatGrid, Timeline } from "@/components/ui";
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

  return (
    <>
      <PageHeader
        title={`Bom dia, ${store.session.actor.split(" ")[0]}.`}
        description={`Resumo de ${formatDate(TODAY)} — o que mudou e o que precisa da sua decisão.`}
      />

      <StatGrid>
        {store.can("view.cases") && (
          <>
            <StatCard value={cases.filter((c) => c.status === "triage").length} label="casos em triagem" href="/admin/cases" />
            <StatCard value={cases.filter((c) => c.status === "examination").length} label="em exame" href="/admin/cases" />
          </>
        )}
        {store.can("view.reports") && (
          <StatCard
            value={visibleReports(store).filter((r) => r.issuedAt.startsWith(month)).length}
            label="laudos emitidos no mês"
            href="/admin/reports"
          />
        )}
        {store.can("view.requests") && (
          <StatCard
            value={pendingRequests.length}
            label="pedidos de alteração pendentes"
            href="/admin/change-requests/pending"
            highlight={pendingRequests.length > 0}
          />
        )}
        {store.can("view.finance") && (
          <>
            <StatCard value={formatCurrencyCompact(finance.billed)} label="faturado em novembro" href="/admin/finance" />
            <StatCard
              value={formatCurrencyCompact(finance.receivable + finance.overdue)}
              label="a receber (inclui atrasos)"
              href="/admin/finance"
              highlight={finance.overdue > 0}
            />
          </>
        )}
      </StatGrid>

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
                  <div>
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
          <Panel
            title="Atividade recente"
            actions={<Link href="/admin/access-log">Ver registro completo</Link>}
          >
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
    </>
  );
}
