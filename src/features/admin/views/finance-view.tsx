"use client";

import { serviceLabel, usesSignatures } from "@/lib/area-copy";
import type { SpecialtyKey } from "@/lib/areas";
import { useState } from "react";
import {
  Button,
  CellStack,
  ConfirmDialog,
  DataTable,
  DialogPresence,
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
import { BarChart } from "@/components/charts";
import { MONTHS, PAYMENT_METHOD_LABELS, PAYMENT_STATUS, SERVICE_LABELS } from "@/lib/constants";
import { downloadText } from "@/lib/download";
import { formatCurrency, formatCurrencyCompact, formatDate, TODAY } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";

/** Bar labels stay one short line: 2.300 reads as "2,3" under a "R$ mil" subtitle. */
const inThousands = (value: number) =>
  (value / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
import type { Payment } from "@/types/domain";
import { CaseLink } from "../helpers";
import styles from "./finance-view.module.css";

/** "Laudo pericial · Grafotécnica · 2 escritas · urgente": what was charged, under the client's name. */
function serviceLine(p: Payment, specialty: SpecialtyKey | undefined): string {
  const parts: string[] = [serviceLabel(p.service, specialty)];
  if (p.signatures && (!specialty || usesSignatures(specialty)))
    parts.push(`${p.signatures} ${p.signatures === 1 ? "escrita" : "escritas"}`);
  else if (specialty && !usesSignatures(specialty)) parts.push("sob orçamento");
  if (p.urgent) parts.push("urgente");
  return parts.join(" · ");
}

export function FinanceView() {
  const store = useDemoStore();
  const toast = useToast();
  const safely = useSafeAction();
  const [period, setPeriod] = useState("");
  const [status, setStatus] = useState("");
  const [method, setMethod] = useState("");
  const [confirming, setConfirming] = useState<Payment | null>(null);

  const summary = store.financeSummary(TODAY.slice(0, 7));
  const rows = store.db.payments
    .filter(
      (p) =>
        (!period || p.date.startsWith(period)) && (!status || p.status === status) && (!method || p.method === method),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  const total = rows.reduce((s, p) => s + p.amount, 0);
  const canOperate = store.can("finance.operate");

  return (
    <>
      <PageHeader
        title="Financeiro"
        description="Recebimentos por caso. Documentos seguem a tabela pública por escrita; as demais áreas, orçamento. Urgência +50%."
      />

      <StatGrid>
        <StatCard value={formatCurrency(summary.billed)} label="faturado em novembro" />
        <StatCard value={formatCurrency(summary.receivable)} label="a receber (pendente)" />
        <StatCard value={formatCurrency(summary.overdue)} label="em atraso" highlight={summary.overdue > 0} />
        <StatCard value={formatCurrency(summary.averageTicket)} label="ticket médio do mês" />
      </StatGrid>

      <div className={styles.columns}>
        <Panel title="Faturamento — últimos 6 meses" subtitle={"Somente lançamentos pagos · barras em R$ mil"}>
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
            {selectOptions([
              ["", "Todo o período"],
              ...MONTHS.slice()
                .reverse()
                .map(([m, l]) => [m, `${l}/2026`] as const),
            ])}
          </Select>
          <Select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
            {selectOptions([
              ["", "Todos os status"],
              ...Object.entries(PAYMENT_STATUS).map(([k, v]) => [k, v[0]] as const),
            ])}
          </Select>
          <Select aria-label="Forma de pagamento" value={method} onChange={(e) => setMethod(e.target.value)}>
            {selectOptions([["", "Todas as formas"], ...Object.entries(PAYMENT_METHOD_LABELS)])}
          </Select>
        </FilterBar>
        <DataTable<Payment>
          onClearFilters={
            period || status || method
              ? () => {
                  setPeriod("");
                  setStatus("");
                  setMethod("");
                }
              : undefined
          }
          caption="Lançamentos financeiros"
          rows={rows}
          rowKey={(p) => p.id}
          rowAttributes={(p) => ({ "data-status": p.status })}
          columns={[
            {
              header: "Lançamento",
              cell: (p) => (
                <CellStack sub={<span className="mono">{formatDate(p.date)}</span>}>
                  <CaseLink store={store} caseId={p.caseId} />
                </CellStack>
              ),
            },
            {
              header: "Cliente e serviço",
              wrap: true,
              minWidth: "10rem",
              cell: (p) => (
                <CellStack sub={serviceLine(p, store.caseById(p.caseId)?.specialty)}>
                  {store.user(p.userId)?.name}
                </CellStack>
              ),
            },
            {
              header: "Valor",
              cell: (p) => <CellStack sub={PAYMENT_METHOD_LABELS[p.method]}>{formatCurrency(p.amount)}</CellStack>,
            },
            { header: "Status", cell: (p) => <StatusPill status={PAYMENT_STATUS[p.status]} /> },
            {
              header: "Ações",
              cell: (p) =>
                canOperate && (p.status === "pending" || p.status === "overdue") ? (
                  <>
                    <div className={styles.rowActions}>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setConfirming(p)}
                        aria-label={`Confirmar pagamento ${p.id}`}
                      >
                        Confirmar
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
                    {p.slipReissuedAt && (
                      <span className={styles.note}>Reemitido em {formatDate(p.slipReissuedAt, true)}</span>
                    )}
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

      <DialogPresence>
        {confirming && (
          <ConfirmDialog
            key={`confirm-${confirming.id}`}
            title="Confirmar pagamento"
            confirmLabel={`Confirmar ${formatCurrency(confirming.amount)}`}
            onClose={() => setConfirming(null)}
            onConfirm={() =>
              safely(() => {
                store.confirmPayment(confirming.id);
                toast(`Pagamento de ${formatCurrency(confirming.amount)} do caso ${confirming.caseId} confirmado.`);
              })
            }
          >
            <dl className={styles.confirmFacts}>
              <dt>Valor</dt>
              <dd className={styles.confirmAmount}>{formatCurrency(confirming.amount)}</dd>
              <dt>Caso</dt>
              <dd className="mono">{confirming.caseId}</dd>
              <dt>Cliente</dt>
              <dd>{store.user(confirming.userId)?.name}</dd>
              <dt>Forma</dt>
              <dd>{PAYMENT_METHOD_LABELS[confirming.method]}</dd>
              <dt>Situação</dt>
              <dd>
                <StatusPill status={PAYMENT_STATUS[confirming.status]} />
              </dd>
            </dl>
            <p className={styles.confirmHint}>
              Confirme só depois de ver o valor creditado. O lançamento passa a “pago” e a confirmação fica registrada
              em seu nome no registro de acessos.
            </p>
          </ConfirmDialog>
        )}
      </DialogPresence>
    </>
  );
}

/** Paid revenue per month, drawn with the panels' chart kit (the current month in the accent colour). */
function RevenueChart({ payments }: { payments: Payment[] }) {
  const values = MONTHS.map(([m]) =>
    payments.filter((p) => p.date.startsWith(m) && p.status === "paid").reduce((s, p) => s + p.amount, 0),
  );
  const labels = MONTHS.map(([, l]) => l);
  const total = values.reduce((s, v) => s + v, 0);
  return (
    <div>
      <p className={styles.chartTotal}>
        {formatCurrency(total)} <span>no período</span>
      </p>
      <BarChart
        values={values}
        labels={labels}
        format={inThousands}
        label={`Faturamento por mês: ${labels.map((l, i) => `${l} ${formatCurrencyCompact(values[i])}`).join(", ")}`}
      />
    </div>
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
