"use client";

import { useState } from "react";
import {
  Alert,
  Button,
  FormField,
  PageHeader,
  Panel,
  Select,
  selectOptions,
  useSafeAction,
  useToast,
} from "@/components/ui";
import { MONTHS } from "@/lib/constants";
import { downloadText } from "@/lib/download";
import { useDemoStore } from "@/store/use-demo-store";

export function AuditExportView() {
  const store = useDemoStore();
  const toast = useToast();
  const safely = useSafeAction();
  const [period, setPeriod] = useState("");

  return (
    <>
      <PageHeader
        eyebrow="Cadeia de custódia"
        title="Exportar auditoria"
        description="Gera um arquivo com o registro de acessos, os hashes de todos os arquivos e os registros de custódia do período. Exclusivo do Dono."
      />
      <Panel>
        <div style={{ maxWidth: "20rem" }}>
          <FormField label="Período">
            {(id) => (
              <Select id={id} value={period} onChange={(e) => setPeriod(e.target.value)}>
                {selectOptions([
                  ["", "Todo o período"],
                  ...MONTHS.slice()
                    .reverse()
                    .map(([m, l]) => [m, `${l}/2026`] as const),
                ])}
              </Select>
            )}
          </FormField>
        </div>
        <p style={{ fontSize: "0.9375rem", color: "var(--graphite)", marginBottom: "1rem", maxWidth: "68ch" }}>
          O arquivo inclui: manifesto de hashes (SHA-256) de cada arquivo recebido e de cada laudo emitido, registro de
          custódia por caso, registro de acessos do painel e identificação de quem gerou a exportação.
        </p>
        <Button
          onClick={() =>
            safely(() => {
              downloadText(`auditoria-veridok-${period || "completa"}.json`, store.buildAuditExport(period));
              toast("Exportação gerada e registrada.");
            })
          }
        >
          Gerar exportação
        </Button>
        <Alert tone="amber" className="">
          No protótipo, a exportação baixa apenas um manifesto JSON de exemplo. Em produção, o pacote incluiria os
          arquivos originais e o carimbo do tempo em cada hash.
        </Alert>
      </Panel>
    </>
  );
}
