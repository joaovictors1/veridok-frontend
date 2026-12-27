"use client";

import { ArrowRight } from "lucide-react";
import { Alert, Button, PageHeader, Panel, StatusPill, useToast } from "@/components/ui";
import { CLIENT_FIELD_LABELS, CLIENT_REQUEST_STATUS } from "@/lib/constants";
import { formatMoment } from "@/lib/format";
import { resendConfirmation, useChangeRequests } from "../api/client-api";
import { useChangeRequestDialogs } from "../components/change-request-dialogs";
import { ResourceGate } from "../components/resource-gate";
import styles from "./requests-view.module.css";

export function RequestsView() {
  const resource = useChangeRequests();
  const toast = useToast();
  const dialogs = useChangeRequestDialogs();

  async function resend(id: string) {
    try {
      await resendConfirmation(id);
      toast("Enviamos o link de novo. Confira também a caixa de spam.");
    } catch (error) {
      toast((error as Error).message, "warning");
    }
  }

  return (
    <ResourceGate resource={resource}>
      {(requests) => (
        <>
          <PageHeader
            title="Pedidos de alteração"
            description="Pedidos de alteração de cadastro e de troca de senha, com a situação de cada um."
            actions={<Button onClick={dialogs.openChange}>Novo pedido</Button>}
          />
          <Panel padded={false}>
            {requests.length === 0 && <p className={styles.none}>Nenhum pedido.</p>}
            {requests.map((r) => (
              <article key={r.id} className={styles.request}>
                <div className={styles.head}>
                  <div>
                    <h2>{CLIENT_FIELD_LABELS[r.type]}</h2>
                    <span className={styles.meta}>
                      {r.code} · solicitado em {formatMoment(r.createdAt, true)}
                    </span>
                  </div>
                  <StatusPill status={CLIENT_REQUEST_STATUS[r.status]} />
                </div>

                <div className={styles.change}>
                  {r.type === "password" ? (
                    <span className={styles.after}>Troca de senha</span>
                  ) : (
                    <>
                      <span className={styles.before}>{r.before || "—"}</span>
                      <ArrowRight size={14} aria-hidden="true" />
                      <span className={styles.after}>{r.after}</span>
                    </>
                  )}
                </div>
                <p className={styles.meta}>Motivo: {r.reason}</p>
                {r.hasAttachment && <span className={styles.attachment}>📎 Documento comprobatório anexado</span>}

                {r.status === "pending" && (
                  <p className={styles.meta}>
                    A equipe da Veridok vai conferir o pedido.
                    {r.type === "password" &&
                      " Depois disso, você recebe um link para criar a nova senha — ninguém da Veridok vê ou define sua senha."}
                  </p>
                )}
                {r.status === "awaitingConfirmation" && (
                  <Alert tone="blue">
                    <span>
                      Pedido aprovado. Abra o link enviado para <strong>{r.after}</strong> para concluir.
                    </span>
                    <Button size="sm" variant="outline" onClick={() => void resend(r.id)}>
                      Enviar o link de novo
                    </Button>
                  </Alert>
                )}
                {r.status === "refused" && <Alert tone="red">Motivo da recusa: {r.refusalReason}</Alert>}
                {r.status === "completed" && (
                  <p className={styles.meta}>Concluído em {formatMoment(r.confirmedAt ?? r.decidedAt, true)}.</p>
                )}
              </article>
            ))}
          </Panel>
          {dialogs.dialog}
        </>
      )}
    </ResourceGate>
  );
}
