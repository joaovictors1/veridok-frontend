"use client";

import Link from "next/link";
import { Alert, Button, Field, FieldGrid, PageHeader, Panel } from "@/components/ui";
import { DEMO_CLIENT_ID } from "@/data/seed";
import { formatDate } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import { useChangeRequestDialogs } from "../components/change-request-dialogs";

export function ProfileView() {
  const store = useDemoStore();
  const dialogs = useChangeRequestDialogs();
  const user = store.user(DEMO_CLIENT_ID)!;
  const open = store.db.requests.filter(
    (r) => r.userId === user.id && (r.status === "pending" || r.status === "awaitingConfirmation"),
  );

  return (
    <>
      <PageHeader
        eyebrow="Área do cliente"
        title="Meus dados"
        description="Por segurança, alterações no cadastro são feitas por pedido e conferidas pela equipe da Veridok antes de valer."
        actions={
          <>
            <Button onClick={dialogs.openChange}>Solicitar alteração</Button>
            <Button variant="outline" onClick={dialogs.openPassword}>
              Solicitar troca de senha
            </Button>
          </>
        }
      />

      {open.length > 0 && (
        <Alert tone="blue">
          <span>
            Você tem {open.length} {open.length === 1 ? "pedido" : "pedidos"} em aberto.{" "}
            <Link href="/client/requests">Acompanhar em Pedidos de alteração</Link>
          </span>
        </Alert>
      )}

      <Panel title="Dados cadastrais" subtitle={`Cliente desde ${formatDate(user.registeredAt)}`}>
        <FieldGrid>
          <Field label="Nome completo">{user.name}</Field>
          <Field label="CPF">
            <span className="mono">{user.document}</span>
          </Field>
          <Field label="Qualificação">{user.qualification}</Field>
          <Field label="Inscrição na OAB">{user.barId}</Field>
          <Field label="Telefone com WhatsApp">{user.phone}</Field>
          <Field label="E-mail (login)">{user.email}</Field>
          <Field label="Senha">•••••••• · troca por pedido, com link enviado ao seu e-mail</Field>
        </FieldGrid>
      </Panel>

      <Alert tone="amber">
        Alterações no cadastro não modificam laudos já emitidos — eles continuam com os dados da data de emissão. Para
        alterar nome ou CPF/CNPJ, anexe um documento comprobatório.
      </Alert>
      {dialogs.dialog}
    </>
  );
}
