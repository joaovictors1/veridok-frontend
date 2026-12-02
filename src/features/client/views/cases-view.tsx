"use client";

import { PageHeader, Panel } from "@/components/ui";
import { DEMO_CLIENT_ID } from "@/data/seed";
import { useDemoStore } from "@/store/use-demo-store";
import { CaseCard } from "../components/case-card";
import { useSupplementDialog } from "../components/supplement-dialog";

export function CasesView() {
  const store = useDemoStore();
  const supplement = useSupplementDialog();
  const cases = store.db.cases
    .filter((c) => c.userId === DEMO_CLIENT_ID)
    .sort((a, b) => b.sentAt.localeCompare(a.sentAt));

  return (
    <>
      <PageHeader
        eyebrow="Área do cliente"
        title="Meus casos"
        description="Cada arquivo que você envia recebe um registro de integridade (hash SHA-256) no momento do recebimento. O original nunca é alterado."
      />
      <Panel title="Todos os casos" subtitle={`${cases.length} casos`} padded={false}>
        {cases.map((c) => (
          <CaseCard key={c.id} record={c} inList onSupplement={supplement.open} />
        ))}
      </Panel>
      {supplement.dialog}
    </>
  );
}
