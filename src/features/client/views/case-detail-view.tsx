"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Stagger, StaggerItem } from "@/components/motion";
import { Button, EmptyState, Field, FieldGrid, Panel, Timeline, useToast } from "@/components/ui";
import { DocumentViewer } from "@/components/shared/document-viewer";
import { DEMO_CLIENT_ID } from "@/data/seed";
import { caseDetail, caseTitle, clientTimeline } from "@/lib/client-case";
import { formatCurrency, formatDate } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import { CaseLetter } from "../components/case-letter";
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
        <nav aria-label="Trilha de navegação" className={styles.crumbs}>
          <Link href="/client/cases">Meus casos</Link>
          <span aria-hidden="true">/</span>
          <span className="mono" aria-current="page">
            {record.id}
          </span>
        </nav>
        <CaseLetter
          record={record}
          greeting={
            <>
              Caso <span className="mono">{record.id}</span> · {caseTitle(record)} · {caseDetail(record)} · enviado em{" "}
              {formatDate(record.sentAt)}
            </>
          }
          files={files}
          onSupplement={supplement.open}
          onDownloadReport={() => toast("Arquivo de exemplo — o protótipo não inclui o PDF.", "warning")}
        />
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
