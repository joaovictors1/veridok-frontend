"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { Alert, Button, EmptyState, Field, FieldGrid, PageHeader, Panel, StatusPill, Timeline } from "@/components/ui";
import { STAGE_LABELS, STAGE_TONE, stageOfCase } from "@/lib/case-flow";
import { DocumentViewer } from "@/components/shared/document-viewer";
import { usesSignatures } from "@/lib/area-copy";
import { areaOf, SPECIALTY_TITLES } from "@/lib/areas";
import { FileList } from "@/components/shared/file-list";
import { PAYMENT_METHOD_LABELS, SERVICE_LABELS } from "@/lib/constants";
import { formatCurrency, formatDate, maskIp } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import { CaseTrack } from "@/features/client/components/case-track";
import { ActionRail } from "../components/action-rail";
import { UserLink, visibleCases } from "../helpers";
import styles from "./case-detail-view.module.css";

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
  const stage = stageOfCase(record, store.db.payments);
  const originals = record.fileIds.map((f) => store.fileById(f)!).filter((f) => f.type !== "report");
  const divergent = record.fileIds
    .map((f) => store.fileById(f)!)
    .filter((f) => store.checks[f.id] && !store.checks[f.id].ok);
  const area = areaOf(record.specialty);
  const signaturesText =
    usesSignatures(record.specialty) && record.signatures
      ? ` — ${record.signatures} ${record.signatures > 1 ? "escritas" : "escrita"}`
      : "";

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Casos", href: "/admin/cases" }, { label: record.id }]}
        title={SERVICE_LABELS[record.service]}
        description={`${SPECIALTY_TITLES[record.specialty]}${signaturesText}`}
        actions={<StatusPill label={STAGE_LABELS[stage].team} tone={STAGE_TONE[stage]} />}
      />

      {divergent.length > 0 && (
        <Alert tone="red">
          <span>
            <strong>Divergência de integridade em {divergent.map((f) => f.name).join(", ")}.</strong> O hash atual não
            corresponde ao registrado no recebimento; o original continua preservado.{" "}
            {divergent.every((f) => store.incidents[f.id]) ? (
              <>
                Incidente registrado no registro de custódia abaixo.{" "}
                <Link href={`/admin/integrity#arquivo-${divergent[0].id}`}>Ver na integridade</Link>
              </>
            ) : (
              <Link href={`/admin/integrity#arquivo-${divergent[0].id}`}>Registrar o incidente</Link>
            )}
          </span>
        </Alert>
      )}

      <div className={styles.layout}>
        <div className={styles.railColumn}>
          <ActionRail record={record} />
        </div>
        <div className={styles.mainColumn}>
          {stage === "examination" ? (
            <>
              <Panel title="Bancada de exame" subtitle="Pré-visualização, zoom e selo de integridade de cada arquivo">
                <DocumentViewer files={record.fileIds.map((f) => store.fileById(f)!)} area={area} />
              </Panel>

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
            </>
          ) : (
            <>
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
                <DocumentViewer files={record.fileIds.map((f) => store.fileById(f)!)} area={area} />
              </Panel>
            </>
          )}
          <Panel title="Arquivos recebidos e hash SHA-256" subtitle="Originais armazenados sem alteração">
            <FileList files={originals} mode="admin" checks={store.checks} verifying={store.verifying} area={area} />
          </Panel>

          <div id="custodia" className={styles.anchor}>
            <Panel title="Registro de custódia">
              <Timeline items={record.custody.map((e) => ({ when: formatDate(e.at, true), content: e.text }))} />
            </Panel>
          </div>
        </div>
      </div>
    </>
  );
}
