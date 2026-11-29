"use client";

import Link from "next/link";
import { AlertTriangle, Banknote, ListChecks, Microscope, Search, Wallet } from "lucide-react";
import { AreaChart, BarChart, Funnel, Heatmap } from "@/components/charts";
import { CustodySummary } from "@/components/shared/custody-summary";
import { Stagger, StaggerItem } from "@/components/motion";
import { Button, ExamSurface, Panel, StatCard, StatGrid, Timeline } from "@/components/ui";
import { dailyCounts, monthKeys, sumByMonth, weeklyCounts } from "@/lib/charts";
import { REQUEST_TYPE_LABELS } from "@/lib/constants";
import { formatCurrency, formatCurrencyCompact, formatDate, pluralize, TODAY } from "@/lib/format";

const MONTH_SHORT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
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

  // ---- Real figures from the demo store for the charts ----
  const months = monthKeys(TODAY, 6);
  const monthLabels = months.map((m) => MONTH_SHORT[Number(m.slice(5, 7)) - 1]);
  const paid = store.db.payments.filter((p) => p.status === "paid");
  const billedByMonth = sumByMonth(
    paid.map((p) => ({ date: p.date, amount: p.amount })),
    months,
  );
  const thisMonth = billedByMonth[5];
  const lastMonth = billedByMonth[4];
  const billedTrend = lastMonth > 0 ? Math.round(((thisMonth - lastMonth) / lastMonth) * 100) : 0;
  const newCasesWeekly = weeklyCounts(
    cases.map((c) => c.sentAt),
    TODAY,
    6,
  );
  const requestsWeekly = weeklyCounts(
    store.db.requests.map((r) => r.createdAt),
    TODAY,
    6,
  );
  const reportsByMonth = months.map((m) => visibleReports(store).filter((r) => r.issuedAt.startsWith(m)).length);
  const files = store.db.files;
  const activity = dailyCounts(
    store.db.accessLog.map((a) => a.at),
    TODAY,
    28,
  );
  const byStatus = (st: string[]) => cases.filter((c) => st.includes(c.status)).length;

  return (
    <Stagger>
      <StaggerItem>
        <ExamSurface as="section" className={styles.hero}>
          <div>
            <p className={styles.eyebrow}>Visão geral · {formatDate(TODAY)}</p>
            <h1 className={styles.greeting}>
              Bom dia, <em>{firstName}.</em>
            </h1>
            <p className={`${ExamSurface.mutedClass} ${styles.lede}`}>O que mudou e o que precisa da sua decisão.</p>
          </div>
          {store.can("view.finance") && (
            <div className={styles.heroChart}>
              <p className={styles.heroChartLabel}>Faturamento · 6 meses</p>
              <AreaChart
                values={billedByMonth}
                labels={monthLabels}
                tone="light"
                height={90}
                label={`Faturamento dos últimos 6 meses: ${billedByMonth.map((v, i) => `${monthLabels[i]} ${formatCurrency(v)}`).join(", ")}`}
              />
            </div>
          )}
        </ExamSurface>
      </StaggerItem>

      <StaggerItem>
        <StatGrid>
          {store.can("view.cases") && (
            <>
              <StatCard
                value={byStatus(["triage", "insufficient"])}
                label="casos em triagem"
                href="/admin/cases"
                icon={<Search />}
                spark={newCasesWeekly}
              />
              <StatCard
                value={byStatus(["paid", "examination"])}
                label="em exame"
                href="/admin/cases"
                icon={<Microscope />}
              />
            </>
          )}
          {store.can("view.requests") && (
            <StatCard
              value={pendingRequests.length}
              label="pedidos de alteração pendentes"
              href="/admin/change-requests/pending"
              icon={<ListChecks />}
              tone="amber"
              highlight={pendingRequests.length > 0}
              spark={requestsWeekly}
            />
          )}
          {store.can("view.finance") && (
            <StatCard
              value={formatCurrencyCompact(finance.billed)}
              label="faturado em novembro"
              href="/admin/finance"
              icon={<Banknote />}
              trend={{
                label: `${Math.abs(billedTrend)}% vs. outubro`,
                direction: billedTrend > 0 ? "up" : billedTrend < 0 ? "down" : "flat",
              }}
              spark={billedByMonth}
            />
          )}
          {store.can("view.finance") && (
            <StatCard
              value={formatCurrencyCompact(finance.receivable + finance.overdue)}
              label="a receber (inclui atrasos)"
              href="/admin/finance"
              icon={finance.overdue > 0 ? <AlertTriangle /> : <Wallet />}
              tone={finance.overdue > 0 ? "red" : "blue"}
              highlight={finance.overdue > 0}
            />
          )}
        </StatGrid>
      </StaggerItem>

      <StaggerItem>
        <div className={styles.insights}>
          {store.can("view.cases") && (
            <Panel title="Funil de casos" subtitle={`${cases.length} casos no total`}>
              <Funnel
                label="Casos por etapa"
                segments={[
                  { label: "Triagem", value: byStatus(["triage"]), tone: "muted" },
                  { label: "Material insuficiente", value: byStatus(["insufficient"]), tone: "amber" },
                  { label: "Em exame", value: byStatus(["paid", "examination"]), tone: "blue" },
                  { label: "Entregues", value: byStatus(["delivered"]), tone: "green" },
                ]}
              />
              {store.can("view.reports") && (
                <div className={styles.subChart}>
                  <p className={styles.subChartLabel}>Laudos emitidos por mês</p>
                  <BarChart
                    values={reportsByMonth}
                    labels={monthLabels}
                    label={`Laudos emitidos por mês: ${reportsByMonth.map((v, i) => `${monthLabels[i]} ${v}`).join(", ")}`}
                  />
                </div>
              )}
            </Panel>
          )}

          {store.can("view.custody") && (
            <Panel title="Cadeia de custódia" actions={<Link href="/admin/integrity">Ver integridade</Link>}>
              <CustodySummary files={files} caption="arquivos com hash idêntico ao do recebimento" />
              <p className={styles.subChartLabel}>Acessos ao painel · 4 semanas</p>
              <Heatmap
                counts={activity}
                label={`Acessos por dia nas últimas 4 semanas, total ${activity.reduce((a, b) => a + b, 0)}`}
              />
            </Panel>
          )}
        </div>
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

function toneOf(tag: string): "amber" | "red" | "blue" {
  if (tag.startsWith("Pagamento") || tag.startsWith("Divergência")) return "red";
  if (tag.startsWith("Material")) return "amber";
  return "blue";
}
