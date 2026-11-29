"use client";

import { useState } from "react";
import {
  Button,
  DataTable,
  FilterBar,
  PageHeader,
  Panel,
  Select,
  StatCard,
  StatGrid,
  StatusPill,
  TableFooter,
  TextButton,
  selectOptions,
  useSafeAction,
  useToast,
} from "@/components/ui";
import { MONTHS, PAYMENT_METHOD_LABELS, PAYMENT_STATUS, SERVICE_LABELS } from "@/lib/constants";
import { downloadText } from "@/lib/download";
import { formatCurrency, formatDate, TODAY } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import type { Payment } from "@/types/domain";
import { CaseLink } from "../helpers";
import styles from "./finance-view.module.css";

export function FinanceView() {
  const store = useDemoStore();
  const toast = useToast();
  const safely = useSafeAction();
  const [period, setPeriod] = useState("");
  const [status, setStatus] = useState("");
  const [method, setMethod] = useState("");

  const summary = store.financeSummary(TODAY.slice(0, 7));
  const rows = store.db.payments
    .filter((p) => (!period || p.date.startsWith(period)) && (!status || p.status === status) && (!method || p.method === method))
    .sort((a, b) => b.date.localeCompare(a.date));
  const total = rows.reduce((s, p) => s + p.amount, 0);
  const canOperate = store.can("finance.operate");

  return (
    <>
      <PageHeader
        eyebrow="Operação"
        title="Financeiro"
        description="Recebimentos por caso, com valores calculados pela tabela pública (preço por escrita; urgência +50%)."
      />

      <StatGrid>
        <StatCard value={formatCurrency(summary.billed)} label="faturado em novembro" />
        <StatCard value={formatCurrency(summary.receivable)} label="a receber (pendente)" />
        <StatCard value={formatCurrency(summary.overdue)} label="em atraso" highlight={summary.overdue > 0} />
        <StatCard value={formatCurrency(summary.averageTicket)} label="ticket médio do mês" />
      </StatGrid>

      <div className={styles.columns}>
        <Panel title="Faturamento — últimos 6 meses" subtitle="Somente lançamentos pagos">
          <RevenueChart payments={store.db.payments} />
        </Panel>
        <Panel title="Composição do faturamento" subtitle="Junho a novembro">
          <h3 className={styles.subhead}>Por serviço</h3>
          <Distribution payments={store.db.payments} pick={(p) => p.service} labels={SERVICE_LABELS} />
          <h3 className={`${styles.subhead} ${styles.spaced}`}>Por forma de pagamento</h3>
          <Distribution payments={store.db.payments} pick={(p) => p.method} labels={PAYMENT_METHOD_LABELS} />
        </Panel>
      </div>

      <Panel
        title="Lançamentos"
        padded={false}
        actions={
          <TextButton
            onClick={() =>
              safely(() => {
                downloadText("lancamentos-veridok.csv", store.buildPaymentsCsv(), "text/csv");
              })
            }
          >
            Exportar CSV
          </TextButton>
        }
      >
        <FilterBar>
          <Select aria-label="Período" value={period} onChange={(e) => setPeriod(e.target.value)}>
            {selectOptions([["", "Todo o período"], ...MONTHS.slice().reverse().map(([m, l]) => [m, `${l}/2026`] as const)])}
          </Select>
          <Select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
            {selectOptions([["", "Todos os status"], ...Object.entries(PAYMENT_STATUS).map(([k, v]) => [k, v[0]] as const)])}
          </Select>
          <Select aria-label="Forma de pagamento" value={method} onChange={(e) => setMethod(e.target.value)}>
            {selectOptions([["", "Todas as formas"], ...Object.entries(PAYMENT_METHOD_LABELS)])}
          </Select>
        </FilterBar>
        <DataTable<Payment>
          caption="Lançamentos financeiros"
          rows={rows}
          rowKey={(p) => p.id}
          rowAttributes={(p) => ({ "data-status": p.status })}
          columns={[
            { header: "Data", cell: (p) => formatDate(p.date) },
            { header: "Caso", cell: (p) => <CaseLink store={store} caseId={p.caseId} /> },
            { header: "Cliente", cell: (p) => store.user(p.userId)?.name },
            { header: "Serviço", cell: (p) => SERVICE_LABELS[p.service] },
            { header: "Escritas", cell: (p) => `${p.signatures ?? "—"}${p.urgent ? " · urgente" : ""}` },
            { header: "Valor", cell: (p) => formatCurrency(p.amount) },
            { header: "Forma", cell: (p) => PAYMENT_METHOD_LABELS[p.method] },
            { header: "Status", cell: (p) => <StatusPill status={PAYMENT_STATUS[p.status]} /> },
            {
              header: "Ações",
              cell: (p) =>
                canOperate && (p.status === "pending" || p.status === "overdue") ? (
                  <>
                    <div className={styles.rowActions}>
                      <Button
                        size="sm"
                        onClick={() =>
                          safely(() => {
                            store.confirmPayment(p.id);
                            toast("Pagamento confirmado e registrado.");
                          })
                        }
                      >
                        Confirmar pagamento
                      </Button>
                      {p.method === "bankSlip" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            safely(() => {
                              store.reissueSlip(p.id);
                              toast("Boleto reemitido (simulado) e enviado ao cliente.");
                            })
                          }
                        >
                          Reemitir boleto
                        </Button>
                      )}
                    </div>
                    {p.slipReissuedAt && <span className={styles.note}>Reemitido em {formatDate(p.slipReissuedAt, true)}</span>}
                  </>
                ) : p.confirmedAt ? (
                  <span className={styles.note}>Confirmado em {formatDate(p.confirmedAt, true)}</span>
                ) : null,
            },
          ]}
        />
        <TableFooter>
          <span>{rows.length} lançamento(s)</span>
          <span>
            Total filtrado: <strong>{formatCurrency(total)}</strong>
          </span>
        </TableFooter>
      </Panel>
    </>
  );
}

function RevenueChart({ payments }: { payments: Payment[] }) {
  const values = MONTHS.map(([m]) =>
    payments.filter((p) => p.date.startsWith(m) && p.status === "paid").reduce((s, p) => s + p.amount, 0),
  );
  const max = Math.max(...values, 1);
  const W = 560;
  const H = 220;
  const base = 186;
  const barW = 54;
  const gap = (W - barW * MONTHS.length) / (MONTHS.length + 1);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Faturamento dos últimos 6 meses">
      <line x1="0" y1={base} x2={W} y2={base} stroke="#E1E6F0" />
      {values.map((v, i) => {
        const h = Math.round((v / max) * 140);
        const x = gap + i * (barW + gap);
        const current = i === MONTHS.length - 1;
        return (
          <g key={MONTHS[i][0]}>
            <rect x={x} y={base - h} width={barW} height={h} rx="2" fill={current ? "#1553E8" : "#9DB5EE"}>
              <title>{`${MONTHS[i][1]}: ${formatCurrency(v)}`}</title>
            </rect>
            <text x={x + barW / 2} y={base - h - 8} textAnchor="middle" fontSize="13" fill="#0B1130">
              {(v / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil
            </text>
            <text x={x + barW / 2} y={base + 20} textAnchor="middle" fontSize="13" fill="#5A6478">
              {MONTHS[i][1]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Distribution<K extends string>({
  payments,
  pick,
  labels,
}: {
  payments: Payment[];
  pick: (p: Payment) => K;
  labels: Record<K, string>;
}) {
  const paid = payments.filter((p) => p.status === "paid");
  const total = paid.reduce((s, p) => s + p.amount, 0) || 1;
  return (
    <div className={styles.distribution}>
      {(Object.keys(labels) as K[]).map((key) => {
        const value = paid.filter((p) => pick(p) === key).reduce((s, p) => s + p.amount, 0);
        const pct = Math.round((value / total) * 100);
        return (
          <div key={key}>
            <div className={styles.distLabel}>
              <span>{labels[key]}</span>
              <span>
                {formatCurrency(value)} · {pct}%
              </span>
            </div>
            <div className={styles.track} role="presentation">
              <div className={styles.fill} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
