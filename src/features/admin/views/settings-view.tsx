"use client";

import { DataTable, Field, FieldGrid, PageHeader, Panel } from "@/components/ui";
import { PRICE_TABLE, priceForSignatures } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";
import styles from "./settings-view.module.css";

interface PriceRow {
  label: string;
  base: string;
  urgent: string;
}

const PRICE_ROWS: PriceRow[] = [
  ...Object.keys(PRICE_TABLE).map((k) => {
    const n = Number(k);
    return {
      label: String(n),
      base: formatCurrency(priceForSignatures(n, false)!),
      urgent: formatCurrency(priceForSignatures(n, true)!),
    };
  }),
  { label: "Acima de 10", base: "Orçamento", urgent: "Orçamento" },
];

export function SettingsView() {
  return (
    <>
      <PageHeader
        title="Configurações"
        description="Dados da empresa e parâmetros usados pelo painel. Somente leitura nesta demonstração."
      />
      <div className={styles.columns}>
        <Panel title="Empresa">
          <FieldGrid>
            <Field label="Nome">Veridok — central de perícias</Field>
            <Field label="Responsável técnico">José Barbosa Silva Neto · CONPEJ 00.004.0292</Field>
            <Field label="Algoritmo de hash">SHA-256 no recebimento de cada arquivo</Field>
            <Field label="Retenção de originais">Armazenamento imutável, sem exclusão manual</Field>
          </FieldGrid>
        </Panel>
        <Panel
          title="Documentos (por escrita)"
          subtitle="Igual à publicada no site · demais áreas sob orçamento"
          padded={false}
        >
          <DataTable<PriceRow>
            caption="Documentos (por escrita)"
            rows={PRICE_ROWS}
            rowKey={(r) => r.label}
            columns={[
              { header: "Escritas", cell: (r) => r.label },
              { header: "Valor", cell: (r) => r.base },
              { header: "Urgente (+50%)", cell: (r) => r.urgent },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
