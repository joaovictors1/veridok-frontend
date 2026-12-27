"use client";

import Link from "next/link";
import { Alert, Button, Field, FieldGrid, PageHeader, Panel } from "@/components/ui";
import { formatMoment } from "@/lib/format";
import { useChangeRequests, useProfile } from "../api/client-api";
import { useChangeRequestDialogs } from "../components/change-request-dialogs";
import { PendingValidation } from "../components/pending-validation";
import { ResourceGate } from "../components/resource-gate";

export function ProfileView() {
  const profile = useProfile();
  const dialogs = useChangeRequestDialogs();
  const open = (useChangeRequests().data ?? []).filter(
    (r) => r.status === "pending" || r.status === "awaitingConfirmation",
  );

  return (
    <ResourceGate resource={profile}>
      {(client) => (
        <>
          <PageHeader
            title="Meus dados"
            description="Por segurança, alterações no cadastro são feitas por pedido e conferidas pela equipe da Veridok antes de valer."
            actions={
              <>
                <Button onClick={dialogs.openChange}>Solicitar alteração</Button>
                <Button variant="outline" onClick={dialogs.openPassword}>
                  Trocar senha
                </Button>
              </>
            }
          />

          <PendingValidation status={client.status} />
          {open.length > 0 && (
            <Alert tone="blue">
              <span>
                Você tem {open.length} {open.length === 1 ? "pedido" : "pedidos"} em aberto.{" "}
                <Link href="/client/requests">Acompanhar em Pedidos de alteração</Link>
              </span>
            </Alert>
          )}

          <Panel title="Dados cadastrais" subtitle={`Cliente desde ${formatMoment(client.registeredAt)}`}>
            <FieldGrid>
              <Field label="Nome completo">{client.name}</Field>
              <Field label={client.documentKind.toUpperCase()}>
                <span className="mono">{client.document}</span>
              </Field>
              <Field label="Qualificação">{client.qualification}</Field>
              <Field label="Inscrição na OAB">{client.barId}</Field>
              <Field label="Telefone com WhatsApp">{client.phone}</Field>
              <Field label="E-mail (login)">{client.email}</Field>
              <Field label="Senha">•••••••• · troca pelo link enviado ao seu e-mail</Field>
            </FieldGrid>
          </Panel>

          <Alert tone="amber">
            Alterações no cadastro não modificam laudos já emitidos — eles continuam com os dados da data de emissão.
            Para alterar nome ou CPF/CNPJ, anexe um documento comprobatório.
          </Alert>
          {dialogs.dialog}
        </>
      )}
    </ResourceGate>
  );
}
