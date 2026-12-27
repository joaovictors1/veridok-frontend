"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Alert, Button, FormField, Input, PageHeader, Panel, Select, selectOptions, useToast } from "@/components/ui";
import { PAYMENT_METHOD_LABELS, priceForSignatures, SERVICE_LABELS } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";
import type { PaymentMethod, ServiceKey } from "@/types/domain";
import { submitCase, useProfile } from "../api/client-api";
import { CaseFilesField } from "../components/case-files-field";
import { PendingValidation } from "../components/pending-validation";
import { ResourceGate } from "../components/resource-gate";
import { useCaseFiles } from "../components/use-case-files";
import styles from "./new-case-view.module.css";

const SERVICES = Object.entries(SERVICE_LABELS);
const PAYMENT_METHODS = Object.entries(PAYMENT_METHOD_LABELS);
const SIGNATURES = Array.from({ length: 10 }, (_, i) => String(i + 1)).map((n) => [n, n] as const);

export function NewCaseView() {
  const profile = useProfile();
  return (
    <ResourceGate resource={profile}>
      {(client) => (
        <>
          <PageHeader
            title="Enviar novo caso"
            description="Escolha o serviço e envie os arquivos originais. A equipe confere o material antes de cobrar qualquer valor."
          />
          <PendingValidation status={client.status} />
          {client.status === "active" && <NewCaseForm />}
        </>
      )}
    </ResourceGate>
  );
}

function NewCaseForm() {
  const router = useRouter();
  const toast = useToast();
  const files = useCaseFiles();
  const [service, setService] = useState<ServiceKey>("report");
  const [signatures, setSignatures] = useState(1);
  const [urgent, setUrgent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useLeaveWarning(files.isSending);

  const price = service === "report" ? priceForSignatures(signatures, urgent) : null;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget);
    if (files.items.length === 0) return setError("Envie os arquivos do caso");
    if (files.isSending) return setError("Aguarde os arquivos terminarem de chegar");
    if (!files.allReceived) return setError("Há arquivo que não chegou: tente de novo ou remova");

    setError("");
    setBusy(true);
    try {
      const created = await submitCase({
        service,
        signatures: service === "report" ? signatures : null,
        urgent,
        lawsuit: String(data.get("lawsuit") ?? "").trim() || null,
        preferredPaymentMethod: data.get("paymentMethod") as PaymentMethod,
        files: files.items.map(({ type, uploadId }) => ({ type, uploadId: uploadId! })),
      });
      toast(`Caso ${created.code} enviado. Avisamos por e-mail quando a triagem terminar.`);
      router.push(`/client/cases/${created.id}`);
    } catch (failure) {
      setError((failure as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate>
      <Panel title="O serviço">
        <div className={styles.grid}>
          <FormField label="Serviço">
            {(id) => (
              <Select id={id} value={service} onChange={(e) => setService(e.target.value as ServiceKey)}>
                {selectOptions(SERVICES)}
              </Select>
            )}
          </FormField>
          {service === "report" && (
            <FormField label="Quantas escritas ou assinaturas examinar">
              {(id) => (
                <Select id={id} value={signatures} onChange={(e) => setSignatures(Number(e.target.value))}>
                  {selectOptions(SIGNATURES)}
                </Select>
              )}
            </FormField>
          )}
          <FormField label="Processo (opcional)" hint="Número e vara, quando houver.">
            {(id) => <Input id={id} name="lawsuit" maxLength={200} autoComplete="off" />}
          </FormField>
          <FormField label="Forma de pagamento preferida">
            {(id) => (
              <Select id={id} name="paymentMethod">
                {selectOptions(PAYMENT_METHODS)}
              </Select>
            )}
          </FormField>
        </div>
        <label className={styles.urgent}>
          <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} />
          Tenho urgência{service === "report" && " (acréscimo de 50%)"}
        </label>
        <p className={styles.price}>
          {price === null ? (
            "Este serviço é orçado pela equipe após a triagem."
          ) : (
            <>
              Valor: <strong>{formatCurrency(price)}</strong>, cobrado só depois da triagem.
            </>
          )}
        </p>
      </Panel>

      <Panel title="Os arquivos" subtitle="O original chega intacto e com registro de integridade">
        <Alert tone="amber">
          <strong>Envie o arquivo original.</strong> Print, foto da tela e imagem recebida como foto no WhatsApp perdem
          detalhes do traço e podem deixar o laudo inconclusivo. No WhatsApp, peça para mandarem como documento.
        </Alert>
        <CaseFilesField files={files} />
      </Panel>

      <div className={styles.footer}>
        <p className={styles.error} role="alert">
          {error}
        </p>
        <Button variant="outline" href="/client/cases">
          Cancelar
        </Button>
        <Button type="submit" busy={busy}>
          {busy ? "Enviando…" : "Enviar caso"}
        </Button>
      </div>
    </form>
  );
}

/** The browser asks before closing the page while a file is still on its way. */
function useLeaveWarning(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [active]);
}
