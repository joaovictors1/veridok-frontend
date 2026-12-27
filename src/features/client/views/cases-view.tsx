"use client";

import { Button, PageHeader, Panel } from "@/components/ui";
import { pluralize } from "@/lib/format";
import { useCases } from "../api/client-api";
import { CaseCard } from "../components/case-card";
import { ResourceGate } from "../components/resource-gate";
import { useSupplementDialog } from "../components/supplement-dialog";
import styles from "./cases-view.module.css";

export function CasesView() {
  const resource = useCases();
  const supplement = useSupplementDialog();

  return (
    <ResourceGate resource={resource}>
      {(cases) => (
        <>
          <PageHeader
            title="Meus casos"
            description="Cada arquivo que você envia recebe um registro de integridade (hash SHA-256) no momento do recebimento. O original nunca é alterado."
            actions={<Button href="/client/cases/new">Enviar novo caso</Button>}
          />
          <Panel
            title="Todos os casos"
            subtitle={`${cases.length} ${pluralize(cases.length, "caso", "casos")}`}
            padded={false}
          >
            {cases.length === 0 && <p className={styles.none}>Você ainda não enviou nenhum caso.</p>}
            {cases.map((c) => (
              <CaseCard key={c.id} record={c} onSupplement={supplement.open} />
            ))}
          </Panel>
          {supplement.dialog}
        </>
      )}
    </ResourceGate>
  );
}
