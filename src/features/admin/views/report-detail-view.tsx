"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  EmptyState,
  Field,
  FieldGrid,
  DialogPresence,
  Modal,
  PageHeader,
  Panel,
  Timeline,
  useSafeAction,
  useToast,
} from "@/components/ui";
import { FileList } from "@/components/shared/file-list";
import { conclusionLabel, serviceLabel } from "@/lib/area-copy";
import { areaOf } from "@/lib/areas";
import { downloadBytes, downloadText } from "@/lib/download";
import { formatDate, pluralize } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import { ReportEditor } from "../components/report-editor";
import { ReportVersions } from "../components/report-versions";
import { CaseLink, UserLink, visibleReports } from "../helpers";

export function ReportDetailView() {
  const { id } = useParams<{ id: string }>();
  const store = useDemoStore();
  const toast = useToast();
  const safely = useSafeAction();
  const [packageOpen, setPackageOpen] = useState(false);
  const [editing, setEditing] = useState(false);

  const report = visibleReports(store).find((r) => r.id === id);

  // Leaving the page with the review open closes it in the audit trail; a saved or closed review logs nothing more.
  useEffect(() => () => store.endReview(id), [store, id]);
  if (!report) {
    return (
      <EmptyState
        title="Não encontrado"
        action={
          <Button variant="outline" href="/admin/reports">
            Voltar
          </Button>
        }
      >
        O registro solicitado não existe ou foi removido desta demonstração.
      </EmptyState>
    );
  }

  const record = store.caseById(report.caseId)!;
  const owner = store.user(record.userId)!;
  const ids = [...report.examinedFileIds, ...report.versions.map((v) => v.fileId)];
  const current = store.currentVersion(report);
  const canReview = store.canReviewArea(areaOf(record.specialty));
  const checks = ids.map((fid) => store.checks[fid]);
  const verifying = ids.some((fid) => store.verifying[fid]);
  const badFiles = ids.filter((fid) => store.checks[fid] && !store.checks[fid].ok).map((fid) => store.fileById(fid)!);
  const lastChecked = checks.every(Boolean)
    ? formatDate(
        checks
          .map((c) => c.checkedAt)
          .sort()
          .at(-1)!,
        true,
      )
    : "";
  const expertLicense = store.db.team.find((m) => m.name === report.expert)?.license;

  async function verify() {
    const results = await store.verifyFiles(ids);
    if (results.every((r) => r.ok)) toast("Integridade confirmada: todos os arquivos idênticos aos recebidos.");
    else {
      const bad = ids.filter((_, i) => !results[i].ok).map((fid) => store.fileById(fid)!.name);
      toast(`Divergência em ${bad.join(", ")}.`, "error");
    }
  }

  function downloadPdf(fileId: string) {
    const bytes = store.reportPdf(fileId);
    if (!bytes) return;
    downloadBytes(store.fileById(fileId)!.name, bytes);
    store.logDownload(fileId);
    toast("Download registrado no registro de acessos.");
  }

  function openReview() {
    safely(() => {
      store.startReview(report!.id);
      setEditing(true);
    });
  }

  function closeReview() {
    store.endReview(report!.id);
    setEditing(false);
  }

  function copyHash(hash: string) {
    (navigator.clipboard ? navigator.clipboard.writeText(hash) : Promise.reject()).then(
      () => toast("Hash copiado."),
      () => toast("Hash: " + hash.slice(0, 16) + "…", "warning"),
    );
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Laudos emitidos", href: "/admin/reports" }, { label: report.id }]}
        title={`Laudo ${report.id}`}
        description={
          <>
            {serviceLabel(record.service, record.specialty)} · caso #{record.id} · {report.requester}
          </>
        }
        actions={
          <>
            {canReview && (
              <Button variant="outline" onClick={openReview} disabled={editing}>
                Revisar laudo
              </Button>
            )}
            <Button onClick={verify} disabled={verifying}>
              Verificar integridade
            </Button>
            {store.can("view.custody") && (
              <Button variant="outline" onClick={() => setPackageOpen(true)}>
                Gerar pacote de auditoria
              </Button>
            )}
          </>
        }
      />

      {!verifying &&
        checks.every(Boolean) &&
        (badFiles.length === 0 ? (
          <Alert tone="green">
            <span>
              <strong>Todos os {ids.length} arquivos estão íntegros.</strong> Na última verificação ({lastChecked}), o
              hash de cada arquivo era idêntico ao registrado no recebimento.
            </span>
          </Alert>
        ) : (
          <Alert tone="red">
            <span>
              <strong>Divergência em {badFiles.map((f) => f.name).join(", ")}.</strong> O hash atual não corresponde ao
              registrado no recebimento, e este laudo examinou{" "}
              {pluralize(badFiles.length, "esse arquivo", "esses arquivos")}. O original continua preservado.{" "}
              <Link href={`/admin/integrity#arquivo-${badFiles[0].id}`}>
                {badFiles.some((f) => !store.incidents[f.id]) ? "Registrar o incidente" : "Ver na integridade"}
              </Link>
            </span>
          </Alert>
        ))}

      <Panel title="Dados do laudo">
        <FieldGrid>
          <Field label="Caso">
            <CaseLink store={store} caseId={record.id} />
          </Field>
          <Field label="Solicitante (na data da emissão)">
            {report.requester}
            {report.requester !== owner.name && (
              <span style={{ fontSize: "0.875rem", color: "var(--graphite)" }}>
                {" "}
                · cadastro atual: <UserLink store={store} userId={owner.id} />
              </span>
            )}
          </Field>
          <Field label="Perito responsável">
            {report.expert}
            {expertLicense ? ` · ${expertLicense}` : ""}
          </Field>
          <Field label="Emitido em">{formatDate(report.issuedAt, true)}</Field>
          <Field label="Conclusão">
            {conclusionLabel(store.reportConclusion(report), areaOf(record.specialty), record.specialty)}
          </Field>
          <Field label="Assinatura">Assinado digitalmente (ICP-Brasil) — ilustrativo</Field>
        </FieldGrid>
      </Panel>

      <Panel
        title="Arquivos originais examinados"
        subtitle="Armazenamento imutável · sem opção de substituir ou apagar"
      >
        <FileList
          files={report.examinedFileIds.map((fid) => store.fileById(fid)!)}
          mode="admin-detailed"
          checks={store.checks}
          verifying={store.verifying}
          onDownload={(fid) => {
            store.logDownload(fid);
            toast("Download registrado no registro de acessos (arquivo não incluído no protótipo).");
          }}
          onCopyHash={copyHash}
        />
        <p style={{ margin: "0.75rem 0 0", fontSize: "0.875rem", color: "var(--graphite)" }}>
          Complementos enviados depois do recebimento entram como arquivos novos, com data e hash próprios — o original
          nunca é sobrescrito.
        </p>
      </Panel>

      <ReportVersions report={report} onDownload={downloadPdf} onCopyHash={copyHash} />

      <Panel title="Registro de custódia do caso">
        <Timeline items={record.custody.map((e) => ({ when: formatDate(e.at, true), content: e.text }))} />
      </Panel>

      <DialogPresence>
        {editing && (
          <ReportEditor
            key="review"
            mode="review"
            service={record.service}
            specialty={record.specialty}
            kicker={`${report.id} · versão ${current.number}`}
            initial={{ conclusion: current.conclusion, content: current.content }}
            onCancel={closeReview}
            onSubmit={({ justification, ...draft }) =>
              safely(() => {
                const version = store.saveRevision(report.id, { ...draft, justification: justification ?? "" });
                setEditing(false);
                toast(`Versão ${version.number} salva. A versão ${version.number - 1} fica guardada.`);
              })
            }
          />
        )}
        {packageOpen && (
          <Modal
            key="package"
            title="Gerar pacote de auditoria"
            submitLabel="Gerar e baixar"
            onClose={() => setPackageOpen(false)}
            onSubmit={() => {
              downloadText(`pacote-auditoria-${report.id}.json`, store.buildManifest(report.id));
              store.registerAuditPackage(report.id);
              toast("Manifesto gerado e download registrado.");
            }}
          >
            <p>
              O pacote do laudo <strong>{report.id}</strong> serve para responder a uma reclamação ou contestação,
              provando que o material examinado é exatamente o que o cliente enviou.
            </p>
            <ul style={{ paddingLeft: "1.25rem", margin: "0 0 0.75rem" }}>
              <li>{report.examinedFileIds.length} arquivo(s) original(is), como recebidos</li>
              <li>Manifesto com o SHA-256 de cada arquivo e do PDF do laudo</li>
              <li>Registro completo de custódia do caso</li>
              <li>PDF do laudo assinado</li>
            </ul>
            <p style={{ fontSize: "0.875rem", color: "var(--graphite)" }}>
              No protótipo, baixa só o manifesto JSON de exemplo.
            </p>
          </Modal>
        )}
      </DialogPresence>
    </>
  );
}
