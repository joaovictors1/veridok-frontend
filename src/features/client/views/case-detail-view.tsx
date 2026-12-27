"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Stagger, StaggerItem } from "@/components/motion";
import { Field, FieldGrid, Panel, Timeline } from "@/components/ui";
import { caseDetail, caseTitle } from "@/lib/client-case";
import { formatCurrency, formatMoment } from "@/lib/format";
import { fileUrl, useCase } from "../api/client-api";
import type { ClientCaseDetail } from "../api/types";
import { CaseLetter } from "../components/case-letter";
import { ReceivedFiles } from "../components/received-files";
import { ResourceGate } from "../components/resource-gate";
import { useSupplementDialog } from "../components/supplement-dialog";
import styles from "./case-detail-view.module.css";

export function CaseDetailView() {
  const { id } = useParams<{ id: string }>();
  const resource = useCase(id);
  return <ResourceGate resource={resource}>{(record) => <CaseDetail record={record} />}</ResourceGate>;
}

function CaseDetail({ record }: { record: ClientCaseDetail }) {
  const supplement = useSupplementDialog();
  const { report } = record;

  return (
    <Stagger>
      <StaggerItem>
        <nav aria-label="Trilha de navegação" className={styles.crumbs}>
          <Link href="/client/cases">Meus casos</Link>
          <span aria-hidden="true">/</span>
          <span className="mono" aria-current="page">
            {record.code}
          </span>
        </nav>
        <CaseLetter
          record={record}
          greeting={
            <>
              Caso <span className="mono">{record.code}</span> · {caseTitle(record)} · {caseDetail(record)} · enviado em{" "}
              {formatMoment(record.submittedAt)}
            </>
          }
          onSupplement={supplement.open}
          reportUrl={report ? fileUrl(record.id, report.fileId) : undefined}
          ownPage
        />
      </StaggerItem>

      <StaggerItem>
        <Panel title="Dados do caso">
          <FieldGrid>
            <Field label="Processo">
              {record.lawsuit ? <span className="mono">{record.lawsuit}</span> : "Sem processo informado"}
            </Field>
            <Field label="Valor">{amountOf(record)}</Field>
            <Field label="Perito responsável">{record.expertName || "Designado após a triagem"}</Field>
            {report && <Field label="Laudo">{report.code} · assinado digitalmente</Field>}
          </FieldGrid>
        </Panel>

        <Panel title="Arquivos" subtitle="Registro de integridade de cada arquivo">
          <ReceivedFiles caseId={record.id} files={record.files} />
          <p className={styles.hashNote}>
            Se você precisar contestar algo, a Veridok consegue provar, pelo hash, que o arquivo examinado é exatamente
            o que você enviou.
          </p>
        </Panel>

        <Panel title="Andamento">
          <Timeline items={record.timeline.map((e) => ({ when: formatMoment(e.at, true), content: e.text }))} />
        </Panel>
      </StaggerItem>
      {supplement.dialog}
    </Stagger>
  );
}

function amountOf(record: ClientCaseDetail): string {
  if (record.status === "insufficient") return "Nada cobrado até a complementação";
  return record.amount === null ? "Orçado pela equipe após a triagem" : formatCurrency(record.amount);
}
