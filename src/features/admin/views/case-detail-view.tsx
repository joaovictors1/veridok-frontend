"use client";

import { useParams } from "next/navigation";
import { Button, EmptyState, Field, FieldGrid, PageHeader, Panel, StatusPill, Timeline } from "@/components/ui";
import { DocumentViewer } from "@/components/shared/document-viewer";
import { FileList } from "@/components/shared/file-list";
import { CASE_STATUS, PAYMENT_METHOD_LABELS, SERVICE_LABELS } from "@/lib/constants";
import { formatCurrency, formatDate, maskIp } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import { CaseTrack } from "@/features/client/components/case-track";
import { UserLink, visibleCases } from "../helpers";

export function CaseDetailView() {
  const { id } = useParams<{ id: string }>();
  const store = useDemoStore();
  const record = visibleCases(store).find((c) => c.id === id);

  if (!record) {
    return (
      <EmptyState
        title="Não encontrado"
        action={
          <Button variant="outline" href="/admin/cases">
            Voltar
          </Button>
        }
      >
        O registro solicitado não existe ou foi removido desta demonstração.
      </EmptyState>
    );
  }

  const owner = store.user(record.userId)!;
  const report = store.reportOfCase(record.id);
  const originals = record.fileIds.map((f) => store.fileById(f)!).filter((f) => f.type !== "report");
  const signaturesText = record.signatures
    ? ` — ${record.signatures} ${record.signatures > 1 ? "escritas" : "escrita"}`
    : "";

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Casos", href: "/admin/cases" }, { label: record.id }]}
        eyebrow={`Caso ${record.id}`}
        title={SERVICE_LABELS[record.service]}
        description={signaturesText.replace(/^ — /, "") || undefined}
        actions={
          <>
            <StatusPill status={CASE_STATUS[record.status]} />
            {report && (
              <Button size="sm" variant="outline" href={`/admin/reports/${report.id}`}>
                Ver laudo {report.id}
              </Button>
            )}
          </>
        }
      />

      <Panel title="Andamento">
        <CaseTrack record={record} size="lg" share={false} />
      </Panel>

      <Panel title="Dados do caso">
        <FieldGrid>
          <Field label="Solicitante">
            <UserLink store={store} userId={owner.id} />
          </Field>
          <Field label={owner.documentKind}>
            <span className="mono">{owner.document}</span>
          </Field>
          <Field label="Qualificação">
            {owner.qualification}
            {owner.barId ? ` · ${owner.barId}` : ""}
          </Field>
          <Field label="Processo">
            {record.lawsuit ? <span className="mono">{record.lawsuit}</span> : "Sem processo informado"}
          </Field>
          <Field label="Valor">
            {formatCurrency(record.amount)}
            {record.paymentMethod
              ? ` · ${PAYMENT_METHOD_LABELS[record.paymentMethod]}`
              : " · nenhum valor cobrado até a complementação"}
          </Field>
          <Field label="Urgência">{record.urgent ? "Sim — acréscimo de 50% aplicado" : "Não"}</Field>
          <Field label="Perito designado">{record.expert || "Ainda não designado"}</Field>
          <Field label="Envio">
            {formatDate(record.sentAt, true)} · IP {maskIp(record.ip, 1)}
          </Field>
        </FieldGrid>
      </Panel>

      <Panel title="Bancada de exame" subtitle="Pré-visualização, zoom e selo de integridade de cada arquivo">
        <DocumentViewer files={record.fileIds.map((f) => store.fileById(f)!)} />
      </Panel>

      <Panel title="Arquivos recebidos e hash SHA-256" subtitle="Originais armazenados sem alteração">
        <FileList files={originals} mode="admin" checks={store.checks} verifying={store.verifying} />
      </Panel>

      <Panel title="Registro de custódia">
        <Timeline items={record.custody.map((e) => ({ when: formatDate(e.at, true), content: e.text }))} />
      </Panel>
    </>
  );
}
