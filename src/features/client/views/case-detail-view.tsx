"use client";

import { FileCheck2, Download } from "lucide-react";
import { useParams } from "next/navigation";
import { ViewTransition } from "react";
import { Stagger, StaggerItem } from "@/components/motion";
import {
  Button,
  EmptyState,
  ExamSurface,
  Field,
  FieldGrid,
  PageHeader,
  Panel,
  StatusPill,
  Timeline,
  useToast,
} from "@/components/ui";
import { DocumentViewer } from "@/components/shared/document-viewer";
import { DEMO_CLIENT_ID } from "@/data/seed";
import { CLIENT_CASE_STATUS } from "@/lib/constants";
import { caseDetail, caseTitle, clientTimeline } from "@/lib/client-case";
import { formatCurrency, formatDate } from "@/lib/format";
import { caseTitleName } from "@/lib/view-transitions";
import { useDemoStore } from "@/store/use-demo-store";
import { CaseCard } from "../components/case-card";
import { useSupplementDialog } from "../components/supplement-dialog";
import styles from "./case-detail-view.module.css";

export function CaseDetailView() {
  const { id } = useParams<{ id: string }>();
  const store = useDemoStore();
  const supplement = useSupplementDialog();
  const toast = useToast();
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
    <Stagger>
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Meus casos", href: "/client/cases" }, { label: record.id }]}
          eyebrow={`Caso ${record.id}`}
          title={
            <ViewTransition name={caseTitleName(record.id)} share="morph" default="none">
              <span className={styles.title}>{caseTitle(record)}</span>
            </ViewTransition>
          }
          description={`${caseDetail(record)} · enviado em ${formatDate(record.sentAt, true)}`}
          actions={<StatusPill status={CLIENT_CASE_STATUS[record.status]} />}
        />
      </StaggerItem>

      {report && (
        <StaggerItem>
          <ExamSurface as="section" className={styles.delivered}>
            <div className={`${ExamSurface.panelClass} ${styles.deliveredIcon}`} aria-hidden="true">
              <FileCheck2 size={26} strokeWidth={1.4} />
            </div>
            <div className={styles.deliveredText}>
              <p className={styles.deliveredEyebrow}>Laudo disponível · {report.id}</p>
              <h2>Seu laudo está pronto.</h2>
              <p className={ExamSurface.mutedClass}>
                Assinado digitalmente e registrado com o mesmo código de integridade dos arquivos do caso.
              </p>
            </div>
            <Button
              variant="light"
              onClick={() => toast("Arquivo de exemplo — o protótipo não inclui o PDF.", "warning")}
            >
              <Download size={16} aria-hidden="true" />
              Baixar laudo (PDF)
            </Button>
          </ExamSurface>
        </StaggerItem>
      )}

      <StaggerItem>
        <Panel padded={false}>
          <CaseCard
            record={record}
            onSupplement={supplement.open}
            trackSize="lg"
            showReportAction={false}
            shareTitle={false}
          />
        </Panel>
      </StaggerItem>

      <StaggerItem>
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
          <DocumentViewer files={files} />
          <p className={styles.hashNote}>
            Se você precisar contestar algo, a Veridok consegue provar, pelo hash, que o arquivo examinado é exatamente
            o que você enviou.
          </p>
        </Panel>

        <Panel title="Andamento">
          <Timeline
            items={clientTimeline(record.custody).map((e) => ({ when: formatDate(e.at, true), content: e.text }))}
          />
        </Panel>
      </StaggerItem>
      {supplement.dialog}
    </Stagger>
  );
}
