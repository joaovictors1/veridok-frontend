"use client";

import { ArrowRight } from "lucide-react";
import { Alert, Button, PageHeader, Panel, StatusPill, useToast } from "@/components/ui";
import { DEMO_CLIENT_ID } from "@/data/seed";
import { CLIENT_FIELD_LABELS, CLIENT_REQUEST_STATUS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import { useChangeRequestDialogs } from "../components/change-request-dialogs";
import styles from "./requests-view.module.css";

export function RequestsView() {
  const store = useDemoStore();
  const toast = useToast();
  const dialogs = useChangeRequestDialogs();
  const requests = store.db.requests
    .filter((r) => r.userId === DEMO_CLIENT_ID)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  function confirmEmail(id: string) {
    store.confirmEmailChange(id);
    toast("E-mail confirmado. Seu novo login já está valendo.");
  }

  return (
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
                  {r.id} · solicitado em {formatDate(r.createdAt, true)}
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
            {r.attachment && <span className={styles.attachment}>📎 {r.attachment}</span>}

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
                <Button size="sm" variant="outline" onClick={() => confirmEmail(r.id)}>
                  Simular clique no link
                </Button>
              </Alert>
            )}
            {r.status === "refused" && <Alert tone="red">Motivo da recusa: {r.refusalReason}</Alert>}
            {r.status === "completed" && (
              <p className={styles.meta}>Concluído em {formatDate(r.confirmedAt ?? r.decidedAt, true)}.</p>
            )}
          </article>
        ))}
      </Panel>
      {dialogs.dialog}
    </>
  );
}
