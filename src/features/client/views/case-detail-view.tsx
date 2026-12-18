"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Stagger, StaggerItem } from "@/components/motion";
import { Alert, Button, EmptyState, Field, FieldGrid, Panel, StatusPill, Timeline, useToast } from "@/components/ui";
import { DocumentViewer } from "@/components/shared/document-viewer";
import { DEMO_CLIENT_ID } from "@/data/seed";
import { CONCLUSION_TONE, conclusionLabel } from "@/lib/area-copy";
import { caseDetail, caseTitle, clientTimeline } from "@/lib/client-case";
import { downloadBytes } from "@/lib/download";
import { formatCurrency, formatDate, shortHash } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import { CaseLetter } from "../components/case-letter";
import { useSupplementDialog } from "../components/supplement-dialog";
import { VerifyPanel } from "../components/verify-panel";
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
  const files = record.fileIds.map((fid) => store.fileById(fid)!).filter((f) => f.type !== "report");
  const area = store.areaOfCase(record.id);
  const current = report ? store.currentVersion(report) : undefined;

  function downloadVersion(fileId: string) {
    const bytes = store.reportPdf(fileId);
    if (!bytes) return toast("O PDF desta versão não está disponível.", "warning");
    downloadBytes(store.fileById(fileId)!.name, bytes);
    store.logClientDownload(record!.userId, fileId);
  }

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
          onDownloadReport={current ? () => downloadVersion(current.fileId) : undefined}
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

        {report && current && (
          <Panel title="Laudo">
            {report.versions.length > 1 && (
              <Alert tone="blue">
                <span>
                  <strong>Laudo revisado em {formatDate(current.issuedAt)}</strong> — versão {current.number} vigente. A
                  versão anterior continua registrada.
                </span>
              </Alert>
            )}
            <div className={styles.report}>
              <div className={styles.reportMain}>
                <p className={styles.reportTitle}>
                  <span className="mono">{report.id}</span> · versão {current.number}
                </p>
                <StatusPill
                  label={conclusionLabel(current.conclusion, area, record.specialty)}
                  tone={CONCLUSION_TONE[current.conclusion]}
                />
                <p className={styles.reportMeta}>
                  Emitido em {formatDate(current.issuedAt, true)} por {current.issuedBy} · SHA-256{" "}
                  <span className="mono">{shortHash(store.fileById(current.fileId)!.sha256)}</span>
                </p>
              </div>
              <Button onClick={() => downloadVersion(current.fileId)}>Baixar laudo (PDF)</Button>
            </div>
            {report.versions.length > 1 && (
              <ol className={styles.versions} aria-label="Versões anteriores">
                {report.versions
                  .slice(0, -1)
                  .reverse()
                  .map((v) => (
                    <li key={v.number} className={styles.version}>
                      <div>
                        <p className={styles.versionTitle}>
                          Versão {v.number} · substituída em {formatDate(report.versions[v.number].issuedAt)}
                        </p>
                        <p className={styles.reportMeta}>
                          Emitida em {formatDate(v.issuedAt, true)} · SHA-256{" "}
                          <span className="mono">{shortHash(store.fileById(v.fileId)!.sha256)}</span>
                        </p>
                        {report.versions[v.number].justification && (
                          <p className={styles.reportMeta}>
                            Motivo da revisão: {report.versions[v.number].justification}
                          </p>
                        )}
                      </div>
                      <Button size="sm" variant="outline" onClick={() => downloadVersion(v.fileId)}>
                        Baixar versão {v.number}
                      </Button>
                    </li>
                  ))}
              </ol>
            )}
          </Panel>
        )}

        <Panel title="Verificar autenticidade" subtitle="Confira se um laudo ou arquivo é o que a Veridok registrou">
          <VerifyPanel userId={record.userId} contextCaseId={record.id} />
        </Panel>

        <Panel title="Arquivos enviados" subtitle="Registro de integridade de cada arquivo">
          <DocumentViewer files={files} area={store.areaOfCase(record.id)} />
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
