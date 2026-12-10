"use client";

import { Lock } from "lucide-react";
import { useId, useState } from "react";
import { StageAge } from "@/components/shared/stage-age";
import {
  Avatar,
  Button,
  ConfirmDialog,
  DialogPresence,
  FormField,
  Select,
  selectOptions,
  useToast,
} from "@/components/ui";
import { STAGE_LABELS, STAGE_STEP, stageOfCase, turnOf } from "@/lib/case-flow";
import { CONCLUSION_LABELS, PAYMENT_METHOD_LABELS, PAYMENT_STATUS, SERVICE_LABELS } from "@/lib/constants";
import { formatCurrency, formatDate, shortHash } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import type { CaseRecord, Payment, ReportConclusion } from "@/types/domain";
import styles from "./action-rail.module.css";

type Dialog = "charge" | "supplement" | "payment" | "report" | null;

/**
 * The case's next action, in one place: stage, whose move it is, how long it has waited, and the one button
 * that moves it on. People who cannot act read why, in words; every action lands in the custody log.
 */
export function ActionRail({ record, custodyHref = "#custodia" }: { record: CaseRecord; custodyHref?: string }) {
  const store = useDemoStore();
  const toast = useToast();
  const headingId = useId();
  const [error, setError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const experts = store.experts();
  const [expertId, setExpertId] = useState(experts.find((m) => m.role === "expert")?.id ?? experts[0]?.id ?? "");
  const [conclusion, setConclusion] = useState<ReportConclusion>("authentic");

  const stage = stageOfCase(record, store.db.payments);
  const turn = turnOf(stage);
  const client = store.user(record.userId);
  const openPayment = store.db.payments.find((p) => p.caseId === record.id && p.status !== "paid");
  const report = store.reportOfCase(record.id);
  const canOperate = store.can("case.operate");
  const isExpert = store.can("report.issue") && record.expert === store.session.actor;
  const reminded = store.reminders[record.id];

  /** Runs a store action; its message stays in the rail on failure, a named toast confirms success. */
  function run(action: () => string) {
    try {
      const message = action();
      setError(null);
      toast(message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível concluir a ação");
    }
  }

  /** Dialog actions throw so the dialog shows the store's message itself. */
  function confirm(action: () => string) {
    const message = action();
    setError(null);
    setDialog(null);
    toast(message);
  }

  const who =
    turn === "team"
      ? { name: "Atendimento", label: "Atendimento" }
      : turn === "client"
        ? { name: client?.name ?? "Cliente", label: `Cliente · ${client?.name ?? ""}` }
        : turn === "expert"
          ? { name: record.expert || "Perito", label: record.expert || "Perito a designar" }
          : null;

  let actions: React.ReactNode = null;
  if (stage === "triage") {
    actions = canOperate ? (
      <>
        <Button className={styles.block} onClick={() => setDialog("charge")}>
          Aceitar e cobrar {formatCurrency(record.amount)}
        </Button>
        <Button className={styles.block} variant="outline" onClick={() => setDialog("supplement")}>
          Pedir complemento
        </Button>
      </>
    ) : (
      <Blocked>A triagem é feita pelo atendimento.</Blocked>
    );
  } else if (stage === "awaitingPayment" || stage === "insufficient") {
    actions = (
      <>
        {stage === "awaitingPayment" && openPayment && (
          <p className={styles.fact}>
            Cobrança de {formatCurrency(openPayment.amount)} · {PAYMENT_METHOD_LABELS[openPayment.method]} ·{" "}
            {PAYMENT_STATUS[openPayment.status][0].toLowerCase()}
          </p>
        )}
        {stage === "insufficient" && record.clientNote && <p className={styles.fact}>Pedido: {record.clientNote}</p>}
        {stage === "awaitingPayment" && openPayment && store.can("finance.operate") && (
          <Button className={styles.block} variant="outline" onClick={() => setDialog("payment")}>
            Confirmar pagamento recebido
          </Button>
        )}
        {canOperate ? (
          <>
            <Button
              className={styles.block}
              variant="outline"
              onClick={() =>
                run(() => {
                  store.remindClient(record.id);
                  return `Lembrete enviado a ${client?.name ?? "o cliente"} (simulado).`;
                })
              }
            >
              Lembrar cliente
            </Button>
            <p className={styles.note}>
              Último lembrete: {reminded ? formatDate(reminded, true).slice(0, 16) : "nenhum enviado"}
            </p>
          </>
        ) : (
          !store.can("finance.operate") && <Blocked>Aguardando o cliente; lembretes são do atendimento.</Blocked>
        )}
      </>
    );
  } else if (stage === "paid") {
    actions = canOperate ? (
      <>
        <FormField label="Perito">
          {(id) => (
            <Select id={id} value={expertId} onChange={(e) => setExpertId(e.target.value)}>
              {selectOptions(
                experts.map((m) => {
                  const load = store.db.cases.filter((c) => c.expert === m.name && c.status === "examination").length;
                  return [m.id, `${m.name} · ${load} em exame`] as const;
                }),
              )}
            </Select>
          )}
        </FormField>
        <Button
          className={styles.block}
          onClick={() =>
            run(() => {
              store.assignExpert(record.id, expertId);
              return `Caso ${record.id} agora em exame com ${record.expert}.`;
            })
          }
        >
          Designar perito
        </Button>
      </>
    ) : (
      <Blocked>A designação do perito é feita pelo atendimento.</Blocked>
    );
  } else if (stage === "examination") {
    actions = isExpert ? (
      <Button className={styles.block} onClick={() => setDialog("report")}>
        Registrar exame e emitir laudo
      </Button>
    ) : (
      <Blocked>Esta etapa é do perito designado: {record.expert}.</Blocked>
    );
  } else if (report) {
    const pdf = store.fileById(report.reportFileId);
    actions = (
      <>
        <dl className={styles.summary}>
          <dt>Laudo</dt>
          <dd className="mono">{report.id}</dd>
          <dt>Entregue</dt>
          <dd className="mono">{formatDate(report.issuedAt, true).slice(0, 16)}</dd>
          {pdf && (
            <>
              <dt>Hash</dt>
              <dd className="mono">{shortHash(pdf.sha256)}</dd>
            </>
          )}
        </dl>
        <Button className={styles.block} variant="outline" href={`/admin/reports/${report.id}`}>
          Ver laudo
        </Button>
      </>
    );
  }

  return (
    <aside className={styles.rail} aria-labelledby={headingId}>
      <div className={styles.top}>
        <span id={headingId} className={styles.kicker}>
          Próxima ação
        </span>
        <span className={styles.step}>Etapa {STAGE_STEP[stage]} de 6</span>
      </div>
      <p className={styles.stage}>{stage === "delivered" ? "Laudo entregue" : STAGE_LABELS[stage].team}</p>
      {who && (
        <div className={styles.row}>
          <span className={styles.rowLabel}>Vez de</span>
          <span className={styles.who}>
            <Avatar name={who.name} size="sm" />
            <span className={styles.whoName}>{who.label}</span>
          </span>
        </div>
      )}
      {stage !== "delivered" && (
        <div className={styles.row}>
          <span className={styles.rowLabel}>Na etapa</span>
          <StageAge record={record} />
        </div>
      )}

      {actions && <div className={styles.actions}>{actions}</div>}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <p className={styles.foot}>
        Cada ação entra no <a href={custodyHref}>registro de custódia</a>.
      </p>

      <DialogPresence>
        {dialog === "charge" && (
          <ConfirmDialog
            key="charge"
            title="Aceitar a triagem e cobrar"
            confirmLabel={`Cobrar ${formatCurrency(record.amount)}`}
            onClose={() => setDialog(null)}
            onConfirm={() =>
              confirm(() => {
                store.acceptAndCharge(record.id);
                return `Cobrança de ${formatCurrency(record.amount)} emitida para o caso ${record.id}.`;
              })
            }
          >
            <Facts record={record} clientName={client?.name} />
            <p className={styles.hint}>
              O cliente recebe a cobrança e o caso passa a aguardar o pagamento. A decisão fica no registro de custódia.
            </p>
          </ConfirmDialog>
        )}
        {dialog === "supplement" && (
          <ConfirmDialog
            key="supplement"
            title="Pedir complemento ao cliente"
            confirmLabel="Pedir complemento"
            reasonLabel="O que falta (o cliente lê este texto)"
            onClose={() => setDialog(null)}
            onConfirm={(note) =>
              confirm(() => {
                store.requestSupplement(record.id, note);
                return `Complemento pedido para o caso ${record.id}. Nenhum valor foi cobrado.`;
              })
            }
          />
        )}
        {dialog === "payment" && openPayment && (
          <PaymentDialog
            payment={openPayment}
            onClose={() => setDialog(null)}
            onConfirm={() =>
              confirm(() => {
                store.confirmPayment(openPayment.id);
                return `Pagamento do caso ${record.id} confirmado. Falta designar o perito.`;
              })
            }
          />
        )}
        {dialog === "report" && (
          <ConfirmDialog
            key="report"
            title="Registrar exame e emitir laudo"
            confirmLabel="Emitir laudo"
            acknowledge="Conferi o exame e o laudo pode ser entregue ao cliente."
            onClose={() => setDialog(null)}
            onConfirm={() =>
              confirm(() => {
                const issued = store.issueReport(record.id, conclusion);
                return `Laudo ${issued.id} emitido. O caso ${record.id} foi entregue.`;
              })
            }
          >
            <FormField label="Conclusão do exame">
              {(id) => (
                <Select id={id} value={conclusion} onChange={(e) => setConclusion(e.target.value as ReportConclusion)}>
                  {selectOptions(Object.entries(CONCLUSION_LABELS))}
                </Select>
              )}
            </FormField>
            <p className={styles.hint}>
              O PDF recebe hash na emissão e entra na cadeia de custódia. Depois de entregue, o laudo não muda.
            </p>
          </ConfirmDialog>
        )}
      </DialogPresence>
    </aside>
  );
}

function Blocked({ children }: { children: React.ReactNode }) {
  return (
    <p className={styles.blocked}>
      <Lock size={16} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

function Facts({ record, clientName }: { record: CaseRecord; clientName?: string }) {
  return (
    <dl className={styles.facts}>
      <dt>Valor</dt>
      <dd className={styles.amount}>{formatCurrency(record.amount)}</dd>
      <dt>Caso</dt>
      <dd className="mono">{record.id}</dd>
      <dt>Cliente</dt>
      <dd>{clientName}</dd>
      <dt>Serviço</dt>
      <dd>
        {SERVICE_LABELS[record.service]}
        {record.urgent ? " · urgente (+50%)" : ""}
      </dd>
    </dl>
  );
}

function PaymentDialog({
  payment,
  onClose,
  onConfirm,
}: {
  payment: Payment;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <ConfirmDialog
      key="payment"
      title="Confirmar pagamento"
      confirmLabel={`Confirmar ${formatCurrency(payment.amount)}`}
      onClose={onClose}
      onConfirm={onConfirm}
    >
      <dl className={styles.facts}>
        <dt>Valor</dt>
        <dd className={styles.amount}>{formatCurrency(payment.amount)}</dd>
        <dt>Forma</dt>
        <dd>{PAYMENT_METHOD_LABELS[payment.method]}</dd>
      </dl>
      <p className={styles.hint}>Confirme só depois de ver o valor creditado. O caso passa a aguardar o perito.</p>
    </ConfirmDialog>
  );
}
