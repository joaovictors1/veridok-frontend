"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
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
  useToast,
} from "@/components/ui";
import { FileList } from "@/components/shared/file-list";
import { CONCLUSION_LABELS, SERVICE_LABELS } from "@/lib/constants";
import { downloadText } from "@/lib/download";
import { formatDate, pluralize } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import { CaseLink, UserLink, visibleReports } from "../helpers";

export function ReportDetailView() {
  const { id } = useParams<{ id: string }>();
  const store = useDemoStore();
  const toast = useToast();
  const [packageOpen, setPackageOpen] = useState(false);

  const report = visibleReports(store).find((r) => r.id === id);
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
  const ids = [...report.examinedFileIds, report.reportFileId];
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
            {SERVICE_LABELS[record.service]} · caso #{record.id} · {report.requester}
          </>
        }
        actions={
          <>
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
          <Field label="Conclusão">{CONCLUSION_LABELS[report.conclusion]}</Field>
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

      <Panel title="PDF do laudo assinado">
        <FileList
          files={[store.fileById(report.reportFileId)!]}
          mode="admin-detailed"
          checks={store.checks}
          verifying={store.verifying}
          onCopyHash={copyHash}
        />
      </Panel>

      <Panel title="Registro de custódia do caso">
        <Timeline items={record.custody.map((e) => ({ when: formatDate(e.at, true), content: e.text }))} />
      </Panel>

      <DialogPresence>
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
