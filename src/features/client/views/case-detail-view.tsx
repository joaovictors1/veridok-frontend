"use client";

import { useParams } from "next/navigation";
import { Button, EmptyState, Field, FieldGrid, PageHeader, Panel, StatusPill, Timeline } from "@/components/ui";
import { FileList } from "@/components/shared/file-list";
import { DEMO_CLIENT_ID } from "@/data/seed";
import { CLIENT_CASE_STATUS } from "@/lib/constants";
import { caseDetail, caseTitle, clientTimeline } from "@/lib/client-case";
import { formatCurrency, formatDate } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import { CaseCard } from "../components/case-card";
import { useSupplementDialog } from "../components/supplement-dialog";

export function CaseDetailView() {
  const { id } = useParams<{ id: string }>();
  const store = useDemoStore();
  const supplement = useSupplementDialog();
  const record = store.caseById(id);

  if (!record || record.userId !== DEMO_CLIENT_ID) {
    return (
      <EmptyState
        title="Não encontrado"
        action={
          <Button variant="outline" href="/client/cases">
            Voltar aos meus casos
          </Button>
        }
      >
        Este caso não existe ou não pertence ao seu cadastro.
      </EmptyState>
    );
  }

  const report = store.reportOfCase(record.id);
  const files = record.fileIds.map((fid) => store.fileById(fid)!);

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Meus casos", href: "/client/cases" }, { label: `#${record.id}` }]}
        title={`#${record.id} — ${caseTitle(record)}`}
        description={`${caseDetail(record)} · enviado em ${formatDate(record.sentAt, true)}`}
        actions={<StatusPill status={CLIENT_CASE_STATUS[record.status]} />}
      />

      <Panel padded={false}>
        <CaseCard record={record} onSupplement={supplement.open} />
      </Panel>

      <Panel title="Dados do caso">
        <FieldGrid>
          <Field label="Processo">
            {record.lawsuit ? <span className="mono">{record.lawsuit}</span> : "Sem processo informado"}
          </Field>
          <Field label="Valor">
            {record.status === "insufficient" ? "Nada cobrado até a complementação" : formatCurrency(record.amount)}
          </Field>
          <Field label="Perito responsável">{record.expert || "Designado após a triagem"}</Field>
          {report && <Field label="Laudo">{report.id} · assinado digitalmente</Field>}
        </FieldGrid>
      </Panel>

      <Panel title="Arquivos enviados" subtitle="Registro de integridade de cada arquivo">
        <FileList files={files} mode="client" />
        <p style={{ margin: "0.75rem 0 0", fontSize: "0.875rem", color: "var(--graphite)" }}>
          Se você precisar contestar algo, a Veridok consegue provar, pelo hash, que o arquivo examinado é exatamente
          o que você enviou.
        </p>
      </Panel>

      <Panel title="Andamento">
        <Timeline
          items={clientTimeline(record.custody).map((e) => ({ when: formatDate(e.at, true), content: e.text }))}
        />
      </Panel>
      {supplement.dialog}
    </>
  );
}
