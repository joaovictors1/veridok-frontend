"use client";

import { ArrowRight, FileCheck, FolderOpen } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion";
import { Alert, Button, Panel, StatCard } from "@/components/ui";
import { SERVICE_LABELS } from "@/lib/constants";
import { pluralize } from "@/lib/format";
import { useCase, useCases, useChangeRequests, useProfile } from "../api/client-api";
import type { ClientCase, ClientProfile } from "../api/types";
import { CaseCard } from "../components/case-card";
import { CaseLetter, pickLetterCase } from "../components/case-letter";
import { PendingValidation } from "../components/pending-validation";
import { ResourceGate } from "../components/resource-gate";
import { useSupplementDialog } from "../components/supplement-dialog";
import styles from "./dashboard-view.module.css";

export function DashboardView() {
  const profile = useProfile();
  const cases = useCases();
  return (
    <ResourceGate resource={profile}>
      {(client) => <ResourceGate resource={cases}>{(list) => <Dashboard client={client} cases={list} />}</ResourceGate>}
    </ResourceGate>
  );
}

function Dashboard({ client, cases }: { client: ClientProfile; cases: ClientCase[] }) {
  const supplement = useSupplementDialog();
  const awaiting = (useChangeRequests().data ?? []).filter((r) => r.status === "awaitingConfirmation");
  const letterCase = pickLetterCase(cases);
  const letter = useCase(letterCase?.id ?? null);

  const firstName = client.name.split(" ")[0];
  const reports = cases.filter((c) => c.status === "delivered").length;
  const inProgress = cases.length - reports;

  return (
    <Stagger>
      <StaggerItem>
        {letterCase ? (
          <ResourceGate resource={letter}>
            {(record) => (
              <CaseLetter
                record={record}
                greeting={
                  <>
                    Olá, {firstName} · caso <span className="mono">{record.code}</span> ·{" "}
                    {SERVICE_LABELS[record.service]}
                  </>
                }
                onSupplement={supplement.open}
              />
            )}
          </ResourceGate>
        ) : (
          <section className={styles.welcome}>
            <h1>Olá, {firstName}.</h1>
            <p>Você ainda não enviou nenhum caso. Quando enviar, ele aparece aqui com a etapa e o que fazer.</p>
          </section>
        )}
      </StaggerItem>

      <PendingValidation status={client.status} />
      {awaiting.map((r) => (
        <Alert key={r.id} tone="blue">
          <strong>Confirme seu novo e-mail.</strong> Enviamos um link para {r.after}. Seu login só muda depois da
          confirmação.
        </Alert>
      ))}

      <StaggerItem>
        <div className={styles.strip}>
          <StatCard
            value={inProgress}
            label={`${pluralize(inProgress, "caso", "casos")} em andamento`}
            href="/client/cases"
            icon={<FolderOpen size={16} />}
          />
          <StatCard
            value={reports}
            label={`${pluralize(reports, "laudo", "laudos")} ${pluralize(reports, "disponível para baixar", "disponíveis para baixar")}`}
            href="/client/cases"
            icon={<FileCheck size={16} />}
            tone="green"
          />
          <section className={styles.cta}>
            <div>
              <h2>Enviar um novo caso</h2>
              <p>Seus dados de cadastro já vêm preenchidos.</p>
            </div>
            <Button variant="light" size="sm" href="/client/cases/new">
              Enviar novo caso
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </section>
        </div>
      </StaggerItem>

      {cases.length > 0 && (
        <StaggerItem>
          <Panel
            title="Casos recentes"
            padded={false}
            actions={
              <Button size="sm" variant="outline" href="/client/cases">
                Ver todos
              </Button>
            }
          >
            {cases.slice(0, 5).map((c) => (
              <CaseCard key={c.id} record={c} onSupplement={supplement.open} />
            ))}
          </Panel>
        </StaggerItem>
      )}
      {supplement.dialog}
    </Stagger>
  );
}
